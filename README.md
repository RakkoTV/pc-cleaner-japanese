# 🇺🇾 Uruguay PC Cleaner & Organizer

Una aplicación simple y segura para limpiar y organizar tu PC, diseñada específicamente para usuarios en Uruguay.

## Características

### 🧹 Limpiador de Archivos Temporales
- Escanea archivos temporales del sistema
- Elimina archivos innecesarios de forma segura
- Selecciona archivos individualmente o en lote
- Visualiza el espacio que liberarás

### 📁 Organizador de Descargas
- Organiza automáticamente tu carpeta Descargas
- Clasifica archivos en:
  - 📄 Documentos (PDF, DOC, XLS, TXT)
  - 🖼️ Imágenes (JPG, PNG, GIF, BMP)
  - 🎬 Videos (MP4, AVI, MKV, MOV)
  - 🎵 Música (MP3, WAV, FLAC, OGG)
  - 💿 Instaladores (EXE, MSI, ZIP, RAR)

### ℹ️ Información del Sistema
- Información de hardware y memoria
- Carpetas del sistema
- Estado del disco

## Instalación

### Desarrollo
```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run electron:dev
```

### Construir ejecutable
```bash
# Construir para Windows
npm run electron:build-win
```

El instalador se generará en la carpeta `dist/`.

## Uso

1. **Abrir la aplicación**
2. **Seleccionar una pestaña**: Limpiador, Organizador o Sistema
3. **Hacer clic en "Escanear"** para analizar archivos
4. **Seleccionar archivos** o usar "Seleccionar todo"
5. **Hacer clic en "Limpiar"** o "Organizar" según corresponda

## Características de Seguridad

- ✅ Sin anuncios ni malware
- ✅ 100% en español rioplatense
- ✅ Código abierto
- ✅ No recopila datos personales
- ✅ Eliminación segura de archivos

## Requisitos del Sistema

- Windows 10 o superior
- 500 MB de espacio libre en disco
- 2 GB de RAM o más

## Tecnología

- **Electron** - Framework para aplicaciones de escritorio
- **React** - Biblioteca JavaScript para la interfaz
- **Vite** - Herramienta de construcción rápida
- **Node.js** - Entorno de ejecución

## Licencia

Este proyecto es de código abierto y está disponible bajo la licencia MIT.

## Autor

Desarrollado por RakkoTV

---

**Nota:** Esta aplicación está diseñada para ser simple y segura. Siempre puedes revisar qué archivos se eliminarán antes de confirmar la acción.
