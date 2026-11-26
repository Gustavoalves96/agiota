import { Request } from "express"
import jwt from "jsonwebtoken"

// devolve o id do usuário do token (Authorization: Bearer ...), ou null se não houver token válido
// as rotas não exigem login, então o token é opcional e serve só para identificar quem fez a ação no log
export function usuarioDoToken(req: Request): number | null {
  const token = req.headers.authorization?.replace("Bearer ", "")
  if (!token) return null
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET as string) as { userLogadoId: number }
    return payload.userLogadoId
  } catch {
    return null
  }
}
