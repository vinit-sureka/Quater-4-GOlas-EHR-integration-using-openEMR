import mysql from 'mysql2/promise';

export class DatabaseService {
    private pool: mysql.Pool;

    constructor() {
        this.pool = mysql.createPool({
            host: '127.0.0.1', // Use IP to force TCP connection (localhost defaults to socket)
            port: 3306,
            user: 'openemr',
            password: 'openemr',
            database: 'openemr',
            waitForConnections: true,
            connectionLimit: 10,
            queueLimit: 0
        });
    }

    async getPatients(name?: string) {
        let query = 'SELECT uuid as id, fname as name_given, lname as name_family, DOB as birthDate, sex as gender FROM patient_data';
        const params: any[] = [];

        if (name) {
            query += ' WHERE fname LIKE ? OR lname LIKE ?';
            params.push(`%${name}%`, `%${name}%`);
        }

        const [rows] = await this.pool.execute(query, params);

        // Transform to FHIR-like format to match frontend expectation
        return (rows as any[]).map(row => {
            let id = null;
            if (row.id) {
                // Convert binary to hex
                const hex = Buffer.from(row.id).toString('hex');
                // Format as UUID with dashes (8-4-4-4-12)
                id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
            }

            return {
                resource: {
                    resourceType: 'Patient',
                    id: id,
                    name: [{
                        given: [row.name_given],
                        family: row.name_family
                    }],
                    birthDate: row.birthDate, // Format YYYY-MM-DD
                    gender: row.gender
                }
            };
        }).filter(p => p.resource.id); // Filter out any with missing IDs
    }
    async getConditions(patientId: string) {
        // First, resolve the PID (integer ID) from the UUID
        // The UUID is stored as binary(16), so we need to convert the string input
        const [patientRows] = await this.pool.execute(
            "SELECT pid FROM patient_data WHERE uuid = UNHEX(REPLACE(?, '-', ''))",
            [patientId]
        );

        const patients = patientRows as any[];
        if (patients.length === 0) {
            return [];
        }

        const pid = patients[0].pid;

        // Fetch medical problems from lists table
        const [rows] = await this.pool.execute(
            "SELECT id, title, begdate as onset, outcome FROM lists WHERE pid = ? AND type = 'medical_problem' AND activity = 1",
            [pid]
        );

        // Map to FHIR Bundle format
        const entries = (rows as any[]).map(row => {
            return {
                resource: {
                    resourceType: 'Condition',
                    id: String(row.id),
                    code: {
                        text: row.title,
                        coding: [{ display: row.title }] // Fallback for display
                    },
                    clinicalStatus: {
                        coding: [{
                            code: 'active', // Default to active, mapped below typically
                            display: 'Active'
                        }]
                    },
                    onsetDateTime: row.onset,
                    text: {
                        div: `<div>${row.title}</div>`
                    }
                }
            };
        });

        return {
            resourceType: 'Bundle',
            total: entries.length,
            entry: entries
        };
    }
}
