import app from "./app";
import config from "./app/config";
import {
	deleteUnverifiedTechnicians,
	updateCompletedSchedules,
	updateTechnicianExperience,
} from "./app/lib/cron";
import { transporter } from "./app/lib/nodemailer";
import { prisma } from "./app/lib/prisma";
import { redisClient } from "./app/lib/redis";
import {
	seedTesterAdmin,
	seedTesterCustomer,
	seedTesterOperator,
	seedTesterTechnician,
} from "./app/utils/seed";
import os from "os";

const PORT = config.port;

const INSTANCE = process.env.INSTANCE_NAME || os.hostname();

const main = async () => {
	try {
		await prisma.$connect();
		console.log("Connected to the database successfully.");

		await redisClient.connect();
		console.log("Redis Connected Successfully.");

		await transporter.verify();
		console.log("Nodemailer Connected Successfully.");

		await seedTesterAdmin();
		await seedTesterOperator();
		await seedTesterTechnician();
		await seedTesterCustomer();

		await deleteUnverifiedTechnicians();
		await updateTechnicianExperience();

		await updateCompletedSchedules();

		app.listen(PORT, () => {
			console.log(`Server is running on port ${PORT} - ${INSTANCE}`);
		});
	} catch (error) {
		console.error("Error starting the server:", error);
		await prisma.$disconnect();
		process.exit(1);
	}
};

main();
