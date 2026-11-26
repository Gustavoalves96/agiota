import { Router } from "express"
import { prisma } from "../lib/prisma"

const router = Router()

// só o nome do usuário: e-mail, senha e código de recuperação não aparecem no log
const comNomeUsuario = { usuario: { select: { nome: true } } }

router.get("/", async (req, res) => {
  // #swagger.tags = ['Logs']
  // #swagger.summary = 'Lista os logs do sistema com o nome do usuário'
  try {
    const logs = await prisma.log.findMany({ include: comNomeUsuario, orderBy: { id: "desc" } })
    res.status(200).json(logs)
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: "Não foi possível processar a solicitação" })
  }
})

router.get("/usuario/:usuarioId", async (req, res) => {
  // #swagger.tags = ['Logs']
  // #swagger.summary = 'Pesquisa os logs de um usuário a partir do seu id'
  const usuarioId = Number(req.params.usuarioId)
  if (!Number.isInteger(usuarioId) || usuarioId <= 0) {
    res.status(400).json({ erro: "Id do usuário inválido" })
    return
  }
  try {
    const logs = await prisma.log.findMany({ where: { usuarioId }, include: comNomeUsuario, orderBy: { id: "desc" } })
    res.status(200).json(logs)
  } catch (error) {
    console.error(error)
    res.status(500).json({ erro: "Não foi possível processar a solicitação" })
  }
})

export default router
