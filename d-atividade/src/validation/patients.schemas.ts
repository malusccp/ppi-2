import { z } from "zod";

const NAME_MESSAGE = "O campo 'name' e obrigatorio e nao pode ser vazio.";
const BIRTH_DATE_MESSAGE = "O campo 'birthDate' e obrigatorio e deve estar no formato AAAA-MM-DD.";
const NATIONAL_ID_MESSAGE = "O campo 'nationalId' e obrigatorio.";

export const createPatientSchema = z.object({
  name: z
    .string({ required_error: NAME_MESSAGE, invalid_type_error: NAME_MESSAGE })
    .trim()
    .min(1, NAME_MESSAGE),
  birthDate: z
    .string({ required_error: BIRTH_DATE_MESSAGE, invalid_type_error: BIRTH_DATE_MESSAGE })
    .regex(/^\d{4}-\d{2}-\d{2}$/, BIRTH_DATE_MESSAGE),
  nationalId: z
    .string({ required_error: NATIONAL_ID_MESSAGE, invalid_type_error: NATIONAL_ID_MESSAGE })
    .trim()
    .min(1, NATIONAL_ID_MESSAGE),
});

export type CreatePatientInput = z.infer<typeof createPatientSchema>;
