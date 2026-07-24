import app from './app'

const port = Number(process.env.PORT ?? 8787)

app.listen(port, () => {
  console.log(`Cloudinary API server listening on http://localhost:${port}`)
})
