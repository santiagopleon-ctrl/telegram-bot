const TelegramBot = require('node-telegram-bot-api')
const axios = require('axios')
const fs = require('fs')                // <-- la crea si no existe



// Pega aquí tu token real de BotFather
const TOKEN = '8953477737:AAFYXdg4C_GvwR1Y2UgVX7mR2liu0g_TX1E'
const bot = new TelegramBot(TOKEN, { polling: true })

console.log('Bot iniciado y escuchando mensajes...')

bot.on('message', async (msg) => {
  console.log('Mensaje recibido:', msg)

  // Obtener fecha YYYY-MM-DD
  const fecha = new Date().toISOString().split('T')[0]

  // Tipos de media que queremos guardar
  const tiposMedia = ['photo', 'video', 'document']

  for (const tipo of tiposMedia) {
    if (msg[tipo]) {

      let fileId

      if (tipo === 'photo') {
        fileId = msg.photo[msg.photo.length - 1].file_id
      } else {
        fileId = msg[tipo].file_id
      }

      const file = await bot.getFile(fileId)
      const url = `https://api.telegram.org/file/bot${TOKEN}/${file.file_path}`

      const buffer = (await axios.get(url, { responseType: 'arraybuffer' })).data

      // Crear carpeta por célula + fecha
      const folder = `./descargas/${msg.chat.title}/${fecha}/`
      fs.mkdirSync(folder, { recursive: true })

      const extension = file.file_path.split('.').pop()
      const filename = `${Date.now()}.${extension}`

      fs.writeFileSync(folder + filename, buffer)

      console.log(`Archivo guardado: ${folder}${filename}`)
    }
  }
})

