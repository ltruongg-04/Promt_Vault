import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email không được để trống")
    .email("Email không hợp lệ"),
  password: z
    .string()
    .min(1, "Mật khẩu không được để trống"),
});

export const registerSchema = z.object({
  username: z
    .string()
    .min(3, "Tên đăng nhập phải từ 3 ký tự")
    .max(50, "Tên đăng nhập tối đa 50 ký tự")
    .regex(
      /^[a-zA-Z0-9_]+$/,
      "Tên đăng nhập chỉ chứa chữ cái, số và dấu gạch dưới"
    ),
  email: z
    .string()
    .min(1, "Email không được để trống")
    .email("Email không hợp lệ"),
  password: z
    .string()
    .min(6, "Mật khẩu phải từ 6 ký tự"),
  fullName: z
    .string()
    .max(100, "Họ tên tối đa 100 ký tự")
    .optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, "Mật khẩu hiện tại không được để trống"),
  newPassword: z
    .string()
    .min(6, "Mật khẩu mới phải từ 6 ký tự"),
});

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
export type ChangePasswordFormData = z.infer<typeof changePasswordSchema>;
