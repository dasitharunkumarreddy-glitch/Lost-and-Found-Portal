const assert = require("node:assert/strict");
const test = require("node:test");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { registerStaffUser, loginUser } = require("../controllers/authController");
const { authorize } = require("../middleware/roleMiddleware");

const makeResponse = () => ({
    statusCode: 200,
    body: null,
    status(code) {
        this.statusCode = code;
        return this;
    },
    json(body) {
        this.body = body;
        return this;
    }
});

const restoreEnvironment = (t, key) => {
    const original = process.env[key];
    t.after(() => {
        if (original === undefined) {
            delete process.env[key];
        } else {
            process.env[key] = original;
        }
    });
};

test("valid invitation code creates a staff account regardless of submitted role", async (t) => {
    restoreEnvironment(t, "STAFF_REGISTRATION_CODE");
    process.env.STAFF_REGISTRATION_CODE = "test-invitation-code";

    const originalFindOne = User.findOne;
    const originalCreate = User.create;
    let createdUser;
    User.findOne = async () => null;
    User.create = async (details) => {
        createdUser = { ...details, _id: "staff-id" };
        return createdUser;
    };
    t.after(() => {
        User.findOne = originalFindOne;
        User.create = originalCreate;
    });

    const response = makeResponse();
    await registerStaffUser({
        body: {
            name: "Portal Staff",
            email: " STAFF@EXAMPLE.EDU ",
            password: "a-secure-password",
            invitationCode: "test-invitation-code",
            role: "student"
        }
    }, response);

    assert.equal(response.statusCode, 201);
    assert.equal(createdUser.role, "staff");
    assert.equal(createdUser.email, "staff@example.edu");
    assert.notEqual(createdUser.password, "a-secure-password");
});

test("invalid invitation code does not create an account", async (t) => {
    restoreEnvironment(t, "STAFF_REGISTRATION_CODE");
    process.env.STAFF_REGISTRATION_CODE = "test-invitation-code";

    const originalFindOne = User.findOne;
    User.findOne = () => {
        throw new Error("User lookup should not run for an invalid code");
    };
    t.after(() => {
        User.findOne = originalFindOne;
    });

    const response = makeResponse();
    await registerStaffUser({
        body: {
            name: "Portal Staff",
            email: "staff@example.edu",
            password: "a-secure-password",
            invitationCode: "incorrect-code",
            role: "staff"
        }
    }, response);

    assert.equal(response.statusCode, 401);
    assert.equal(response.body.message, "Invalid invitation code");
});

test("staff registration is disabled when no invitation code is configured", async (t) => {
    restoreEnvironment(t, "STAFF_REGISTRATION_CODE");
    delete process.env.STAFF_REGISTRATION_CODE;

    const response = makeResponse();
    await registerStaffUser({ body: {} }, response);

    assert.equal(response.statusCode, 503);
});

test("login rejects credentials when the selected role differs from the stored role", async (t) => {
    restoreEnvironment(t, "JWT_SECRET");
    process.env.JWT_SECRET = "test-only-jwt-secret";

    const originalFindOne = User.findOne;
    const password = "a-secure-password";
    const hashedPassword = await bcrypt.hash(password, 4);
    User.findOne = () => ({
        select: async () => ({
            _id: { toString: () => "student-id" },
            name: "Portal Student",
            email: "student@example.edu",
            password: hashedPassword,
            role: "student"
        })
    });
    t.after(() => {
        User.findOne = originalFindOne;
    });

    const response = makeResponse();
    await loginUser({
        body: {
            email: "student@example.edu",
            password,
            role: "staff"
        }
    }, response);

    assert.equal(response.statusCode, 401);
    assert.equal(response.body.message, "Invalid email or password");
});

test("students are denied staff-only routes", () => {
    let nextCalled = false;
    const response = makeResponse();

    authorize("staff")(
        { user: { role: "student" } },
        response,
        () => {
            nextCalled = true;
        }
    );

    assert.equal(response.statusCode, 403);
    assert.equal(response.body.message, "Access denied");
    assert.equal(nextCalled, false);
});
