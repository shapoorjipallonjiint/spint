import cron from "node-cron";
import connectDB from "@/lib/mongodb";
import Upload from "@/app/models/Upload";
import { deleteDropboxFile } from "@/lib/connectDropbox";
import { getDropboxPathFromUrl } from "@/lib/getDropboxPathFromUrl";

export function startUploadCleanupCron() {

    cron.schedule("0 0 3 * * *", async () => {


        try {

            await connectDB();

            const unusedFiles = await Upload.find({ status: "unused" });


            for (const file of unusedFiles) {

                if (!file.path) continue;


                try {

                    await deleteDropboxFile(file.path);

                    await Upload.deleteOne({ _id: file._id });


                } catch (err) {

                    console.error("Failed deleting:", file.path, err);

                }
            }

        } catch (error) {

            console.error("Cleanup job failed:", error);

        }

    });

}