 
const ARCHIVE_DAYS = 30;

const getArchiveCutoff = () => {
    return new Date(
        Date.now() - ARCHIVE_DAYS * 24 * 60 * 60 * 1000
    );
};

module.exports = { getArchiveCutoff };
