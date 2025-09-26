🛍️ API Ecommerce - Tienda de Camisas

    API RESTful para la gestión de una tienda de camisas. Desarrollada en Node.js + Expresscon 
    base de datos MongoDB. Incluye autenticación, gestión de usuarios, productos, 
    carritos de compra y utilidades para la integración de pagos e imágenes.


🚀 Características

    - Autenticación JWT (registro, login, recuperación de cuenta).  
    - Gestión de usuarios (crear, actualizar, eliminar).  
    - Gestión de productos (camisas: CRUD completo).  
    - Carrito de compras (añadir, eliminar, listar).  
    - Middleware de validación y subida de imágenes.  
    - Paginación y utilidades para consultas optimizadas.  
    - Integración con servicios externos (cloud storage, passport).  


📂 Estructura del proyecto

    - Backend: Node.js + Express  
    - Base de datos: MongoDB (Mongoose)  

    /src
    │
    ├── /controllers            # Controladores (lógica de negocio)
    │   ├── authController.js
    │   ├── cartsController.js
    │   ├── ProductController.js
    │   └── userController.js
    │
    ├── /database                    # Configuración y conexión a la base de datos
    │   └── dataBase.js
    │
    ├── /middleware             # Middlewares personalizados
    │   └── /image
    │        └── Quokka.png
    │
    ├── /lib                    # Librerías auxiliares (tamaño para las tallas de las camisas)
    │   └── sizesQuokka.js
    │
    ├── /tools                  # Herramientas de soporte
    │   ├── Paginate.js
    │   ├── process.js
    │   └── Token.js
    │
    ├── /utils                  # Utilidades y helpers
    │   ├── cloudStorage.js
    │   ├── ecommerce-*.js      # Archivo de google cloud storage para archivos
    │   ├── passport.js
    │   ├── recoveryPass.js
    │   └── verifyAccount.js
    │
    ├── /models                 # Modelos de la BD con Mongoose
    │   ├── Carts.js
    │   ├── Product.js
    │   └── User.js
    │
    ├── /routes                 # Definición de rutas
    │   ├── app.js
    │   ├── config.js
    │   ├── index.js
    │   └── start.js
    │
    ├── /storage                # Almacenamiento local de archivos
    │
    ├── app.js                  # Configuración principal de Express
    ├── index.js                # Punto de entrada del servidor
    └── start.js                # Inicializador del proyecto


⚙️ Instalación y ejecución

    1. Clonar repositorio
        - https://gitlab.com/rizofredy5/Ecommerce.git
        - cd Ecommerce

    2. Instalar dependencias
        - npm install

    3. Configurar variables de entorno fuera de carpeta src con nombre .env
        - PORT=PORT
        - SECRET=SECRET
        - MONGODB_URL=MONGODB_URL

        - #! Envio de mensajes por correo (crear app en google apps para sacar credenciales)
        - USER_EMAIL=USER_EMAIL (correo@ejemplo.com)
        - PASS_EMAIL=PASS_EMAIL (contraseña_de_app (no tu contraseña personal, generar desde Google Apps))

        - #! Credenciales de google cloud
        - NAMEGOOGLECLOUD=NAMEGOOGLECLOUD
        - CLIENT_ID=CLIENT_ID
        - CLIENT_SECRET=CLIENT_SECRET
        - CLIENT_URL=CLIENT_URL
    
    4. Ejecutar en modo desarrollo (Local)
        - npm run dev

📜 Scripts disponibles

    1. npm run dev → Instalar dependencias al clonar o descargar proyecto
    
    2. npm run dev → Ejecutar proyecto en modo desarrollo (local)   
