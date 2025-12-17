import { Router, Request, Response } from 'express';
import { FHIRService } from '../services/fhir.service';
import { DatabaseService } from '../services/db.service';
import { requireAuth } from '../middleware/auth.middleware';

const router = Router();
const dbService = new DatabaseService();

// Apply authentication middleware to all routes
router.use(requireAuth);

/**
 * GET /api/patient/search
 * Search for patients
 */
router.get('/search', async (req: Request, res: Response) => {
    try {
        const { name } = req.query;
        // Use direct DB access to bypass OAuth scope limitations for patient list
        const patients = await dbService.getPatients(name as string | undefined);

        // Return as FHIR Bundle
        res.json({
            resourceType: 'Bundle',
            total: patients.length,
            entry: patients
        });
    } catch (error: any) {
        console.error('Search patients error:', error);
        res.status(500).json({
            error: {
                code: 'SEARCH_ERROR',
                message: 'Failed to search patients',
            },
        });
    }
});

/**
 * POST /api/patient/select
 * Set active patient context
 */
router.post('/select', async (req: Request, res: Response) => {
    try {
        const { patientId } = req.body;
        if (!patientId) {
            return res.status(400).json({
                error: { code: 'MISSING_ID', message: 'Patient ID is required' }
            });
        }

        req.session.patientId = patientId;
        req.session.save(); // Ensure session is saved

        res.json({ message: 'Patient context updated', patientId });
    } catch (error: any) {
        console.error('Select patient error:', error);
        res.status(500).json({
            error: {
                code: 'CONTEXT_ERROR',
                message: 'Failed to update patient context',
            },
        });
    }
});

/**
 * GET /api/patient
 * Get current patient demographics
 */
router.get('/', async (req: Request, res: Response) => {
    try {
        if (!req.session.patientId) {
            return res.status(400).json({
                error: {
                    code: 'MISSING_PATIENT',
                    message: 'No patient context found in session',
                },
            });
        }

        const fhirService = new FHIRService(req.session.accessToken!);
        const patient = await fhirService.getPatient(req.session.patientId!);

        res.json(patient);
    } catch (error: any) {
        console.error('Get patient error:', error);
        res.status(500).json({
            error: {
                code: 'FETCH_ERROR',
                message: 'Failed to fetch patient data',
            },
        });
    }
});

/**
 * GET /api/patient/observations
 * Get patient observations (vital signs, lab results)
 */
router.get('/observations', async (req: Request, res: Response) => {
    try {
        if (!req.session.patientId) {
            return res.status(400).json({
                error: {
                    code: 'MISSING_PATIENT',
                    message: 'No patient context found in session',
                },
            });
        }

        const { category } = req.query;
        const fhirService = new FHIRService(req.session.accessToken!);
        const observations = await fhirService.getObservations(
            req.session.patientId!,
            category as string | undefined
        );

        res.json(observations);
    } catch (error: any) {
        console.error('Get observations error:', error);
        res.status(500).json({
            error: {
                code: 'FETCH_ERROR',
                message: 'Failed to fetch observations',
            },
        });
    }
});

/**
 * GET /api/patient/conditions
 * Get patient conditions (diagnoses)
 */
router.get('/conditions', async (req: Request, res: Response) => {
    try {
        if (!req.session.patientId) {
            return res.status(400).json({
                error: {
                    code: 'MISSING_PATIENT',
                    message: 'No patient context found in session',
                },
            });
        }

        // Use DB Service directly because OpenEMR FHIR API returns empty condition names (bug workaround)
        const conditions = await dbService.getConditions(req.session.patientId!);

        res.json(conditions);
    } catch (error: any) {
        console.error('Get conditions error:', error);
        res.status(500).json({
            error: {
                code: 'FETCH_ERROR',
                message: 'Failed to fetch conditions',
            },
        });
    }
});

/**
 * GET /api/patient/medications
 * Get patient medications
 */
router.get('/medications', async (req: Request, res: Response) => {
    try {
        if (!req.session.patientId) {
            return res.status(400).json({
                error: {
                    code: 'MISSING_PATIENT',
                    message: 'No patient context found in session',
                },
            });
        }

        const fhirService = new FHIRService(req.session.accessToken!);
        const medications = await fhirService.getMedications(req.session.patientId!);

        res.json(medications);
    } catch (error: any) {
        console.error('Get medications error:', error);
        res.status(500).json({
            error: {
                code: 'FETCH_ERROR',
                message: 'Failed to fetch medications',
            },
        });
    }
});

/**
 * GET /api/patient/allergies
 * Get patient allergies
 */
router.get('/allergies', async (req: Request, res: Response) => {
    try {
        if (!req.session.patientId) {
            return res.status(400).json({
                error: {
                    code: 'MISSING_PATIENT',
                    message: 'No patient context found in session',
                },
            });
        }

        const fhirService = new FHIRService(req.session.accessToken!);
        const allergies = await fhirService.getAllergies(req.session.patientId!);

        res.json(allergies);
    } catch (error: any) {
        console.error('Get allergies error:', error);
        const errorMessage = error.response?.data?.error_description || error.message || 'Failed to fetch allergies';
        res.status(500).json({
            error: {
                code: 'FETCH_ERROR',
                message: errorMessage,
                details: error.response?.data
            },
        });
    }
});

export default router;
