import "next-auth"
import "next-auth/jwt"

declare module "next-auth" {
  interface Session {
    user: {
      id: string
      email: string
      name: string
      role: string
      studentId: string
    }
  }

  interface User {
    role: string
    studentId: string
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: string
    studentId: string
  }
}
