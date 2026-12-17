
const cron = require("node-cron");
const Item = require("../models/Item");

const {
    getArchiveCutoff
} = require("../utils/itemAge");

const archiveExpiredItems = async () => {

    const result = await Item.updateMany(
        {
            status: "active",
            createdAt: {
                $lte: getArchiveCutoff()
            }
        },
        {
            $set: {
                status: "archived",
                archivedAt: new Date()
            }
        }
    );

    if (result.modifiedCount > 0) {
        console.log(
            `${result.modifiedCount} expired items archived`
        );
    }

    return result.modifiedCount;
};

const startArchiveJob = () => {

    cron.schedule("* * * * *", async () => {
        try {
            await archiveExpiredItems();
        } catch (error) {
            console.error(
                "Archive job failed:",
                error.message
            );
        }
    });

    console.log("Automatic archive job started");
};

module.exports = {
    archiveExpiredItems,
    startArchiveJob
};
