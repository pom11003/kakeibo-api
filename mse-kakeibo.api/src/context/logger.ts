import winston from 'winston';

const logger = winston.createLogger({
    // info 以上（error / warn / info）を出す
    level: 'info',
    format: winston.format.combine(
        winston.format.timestamp(),
        winston.format.json()
    ),
    transports: [
        new winston.transports.Console(),
        // new winston.transports.File({ filename: 'logfile.log' })
    ]
});

export default logger;
