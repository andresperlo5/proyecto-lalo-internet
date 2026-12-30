import { z } from "zod";

const digitsOnly = /^\d+$/;

export const customerUpdateSchema = z.object({
  id: z.string().min(1, "ID de abonado inválido."),

  firstName: z.string().trim().min(1, "El nombre es obligatorio."),

  lastName: z.string().trim().min(1, "El apellido es obligatorio."),

  dni: z
    .string()
    .trim()
    .regex(digitsOnly, "El DNI debe contener solamente números."),

  cuil: z
    .string()
    .trim()
    .regex(/^\d{11}$/, "El CUIL debe contener 11 dígitos.")
    .refine(isValidCuil, "El CUIL no es válido."),

  email: z
    .string()
    .trim()
    .email("Ingresá un correo electrónico válido.")
    .transform((value) => value.toLowerCase()),

  phoneCountryCode: z
    .string()
    .trim()
    .regex(/^\+\d{1,3}$/, "Código de país inválido."),

  phoneNumber: z
    .string()
    .trim()
    .regex(digitsOnly, "El teléfono debe contener solamente números."),

  address: z.string().trim().min(1, "El domicilio es obligatorio."),
});

export const customerStatusSchema = z.object({
  customerId: z.string().min(1, "ID de abonado inválido."),
  status: z.enum(["ACTIVE", "SUSPENDED", "DISCHARGED"]),
});

export type CustomerUpdateInput = z.infer<typeof customerUpdateSchema>;

export type CustomerStatusInput = z.infer<typeof customerStatusSchema>;

function isValidCuil(cuil: string): boolean {
  const multipliers = [5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

  const sum = multipliers.reduce(
    (total, multiplier, index) => total + Number(cuil[index]) * multiplier,
    0,
  );

  const remainder = sum % 11;
  const checkDigit = remainder === 0 ? 0 : remainder === 1 ? 9 : 11 - remainder;

  return Number(cuil[10]) === checkDigit;
}
