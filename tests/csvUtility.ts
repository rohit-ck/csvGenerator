
import * as fs from "fs";
import csvParser from "csv-parser";
import { createObjectCsvWriter } from "csv-writer";

interface Turn {
    role: "user" | "agent";
    message: string;
    index: number;
}

interface Row {
    utterance: string;
    expectedResponse: string;
    conversationHistory: Turn[];
}

const inputFile: string = process.argv[2] || "CA-T22Test_2025-09-23_1519 (1).csv";
const outputFile: string = process.argv[3] || "output.csv";

let rows: Row[] = [];
let history: Turn[] = [];
let indexCounter = 0;

function removeBOM(str: string): string {
    return str.replace(/^\uFEFF/, "");
}

async function processCSV(): Promise<void> {
    return new Promise((resolve, reject) => {
        fs.createReadStream(inputFile)
            .pipe(csvParser())
            .on("data", (data: any) => {
                try {
                    const utterance = removeBOM(
                        data["Utterance"] ?? Object.values(data)[0]
                    );

                    const expected =
                        data["Expected Response"] ?? Object.values(data)[1];

                    if (!utterance || !expected) return;

                    // Deep clone history
                    const currentHistory: Turn[] = JSON.parse(
                        JSON.stringify(history)
                    );

                    rows.push({
                        utterance,
                        expectedResponse: expected,
                        conversationHistory: currentHistory
                    });

                    // Append user turn
                    history.push({
                        role: "user",
                        message: utterance,
                        index: indexCounter++
                    });

                    // Append agent turn
                    history.push({
                        role: "agent",
                        message: expected,
                        index: indexCounter++
                    });

                } catch (err) {
                    console.error("Row processing error:", err);
                }
            })
            .on("end", () => resolve())
            .on("error", (err: Error) => reject(err));
    });
}

async function writeOutput(): Promise<void> {
    const csvWriter = createObjectCsvWriter({
        path: outputFile,
        header: [
            { id: "utterance", title: "Utterance" },
            { id: "expectedResponse", title: "Expected Response" },
            { id: "conversationHistory", title: "Conversation History" }
        ]
    });

    const formattedRows = rows.map((r) => ({
        utterance: r.utterance,
        expectedResponse: r.expectedResponse,
        conversationHistory: JSON.stringify(r.conversationHistory)
    }));

    await csvWriter.writeRecords(formattedRows);
}

async function main(): Promise<void> {
    try {
        await processCSV();
        await writeOutput();
        console.log(`✅ Output written to ${outputFile}`);
    } catch (error) {
        console.error("❌ Error processing files:", error);
        process.exit(1);
    }
}

main();
