import { z } from "zod";

export const registerSchema = z.object({

  name: z.string().min(1, "Name is required"),

  email: z.email("Invalid email address"),

  password: z.string().min(8, "Password must be at least 8 characters"),

  phone: z.string().regex(/^\d{10}$/, "Phone number must be exactly 10 digits")

});

export const loginSchema = z.object({
  email: z.email("Invalid email address"),
  password: z.string().min(1, "Password is required")
});

export const updateSchema = z.object({

  name: z.string().min(1).optional(),
  phone: z.string().regex(/^\d{10}$/, "Phone number must be exactly 10 digits").optional()
});
