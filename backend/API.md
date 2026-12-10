
Documentación de la API – Futbolero

1. Descripción general

La API de Futbolero permite la comunicación entre el frontend desarrollado en React y el backend desarrollado con Node.js y Express.

El backend utiliza mongoDB como sistema de almacenamiento y Mongoose para gestionar los datos.

La API permite consultar árbitros y equipos, registrar equipos, gestionar usuarios y controlar el acceso mediante sesiones y roles.

2. Tecnologías utilizadas

- Node.js: entorno donde se ejecuta todo.
- Express: creación y gestión de rutas HTTP.
- MongoDB: almacenamiento de información.
- Mongoose: modelado y consultas hacia la base de datos.
- bcryptjs: cifrado de contraseñas mediante hash.
- express-session: administración de sesiones.
- connect-mongo: almacenamiento de sesiones en MongoDB.

3. Endpoints disponibles

| Método | Endpoint | Descripción |
|---|---|---|
| GET | `/api/salud` | Comprueba el funcionamiento del servidor. |
| GET | `/api/equipos` | Obtiene los equipos registrados. |
| POST | `/api/equipos` | Registra un nuevo equipo. |
| GET | `/api/arbitros` | Obtiene los árbitros registrados. |
| POST | `/api/auth/login` | Inicia sesión. |
| POST | `/api/auth/logout` | Cierra la sesión actual. |
| GET | `/api/auth/me` | Obtiene los datos del usuario autenticado. |
| GET | `/api/auth/control-arbitral` | Verifica el acceso al control arbitral. |
| POST | `/api/auth/register` | Registra un nuevo usuario. |

4. Detalle de los endpoints

4.1 Estado del servidor

GET `/api/salud`

Permite comprobar que el servidor está funcionando.

Respuesta:

{
  "ok": true
}


4.2 Consultar equipos

GET `/api/equipos`

Obtiene los equipos almacenados en MongoDB.

4.3 Registrar equipo

POST `/api/equipos`

Datos de entrada:


{
  "nombre": "Equipo UDP",
  "categoria": "Primera"
}


El nombre es obligatorio. Si el registro es correcto, devuelve el equipo creado con código HTTP 201.

4.4 Consultar árbitros

GET `/api/arbitros`

Consulta los árbitros registrados en la colección correspondiente de mongoDB y devuelve sus datos en formato JSON.

4.5 Iniciar sesión

POST `/api/auth/login`

Datos de entrada:


{
  "correo": "usuario@example.com",
  "contrasena": "contraseña"
}


El servidor busca el correo registrado y verifica la contraseña mediante bcryptjs que guarda toda con hashes las claves.

Si las credenciales son correctas, crea una sesión y devuelve los datos del usuario y su rol.

4.6 Cerrar sesión

POST `/api/auth/logout`

Destruye la sesión actual y elimina la cookie de autenticación.

4.7 Consultar usuario actual

GET `/api/auth/me`

Requiere una sesión válida.

Devuelve información del usuario autenticado, incluyendo nombre, correo, rol y, cuando corresponde, su identificación de árbitro.

4.8 Acceso al control arbitral

GET `/api/auth/control-arbitral`

Requiere:

- Una sesión válida.
- El rol de arbitro.

Si ambas condiciones se cumplen, devuelve un mensaje de acceso autorizado junto con el nombre y rol del usuario.

4.9 Registrar usuario

POST `/api/auth/register`

Datos de entrada:


{
  "usuario": "Nombre de usuario",
  "correo": "usuario@example.com",
  "password": "contraseña de al menos 12 caracteres"
}


El sistema valida los campos, comprueba que el correo no esté registrado y almacena la contraseña mediante bcryptjs mediante hashes para que tenga mejor seguridad en  la base de datos.

Los usuarios nuevos reciben el rol pendiente por defecto.

5. Control de acceso y seguridad

La API utiliza sesiones administradas mediante express-session y almacenadas en MongoDB con connect-mongo.

Se implementan dos mecanismos de autorización:

- `verificarSesion`: comprueba que el usuario tenga una sesión válida y que exista en la base de datos.
- `verificarRol`: comprueba que el usuario tenga el rol necesario para acceder a una ruta protegida.

Los roles disponibles son:

- pendiente
- arbitro
- coordinador
- administrador

Las contraseñas no se almacenan directamente, sino mediante hashes generados con bcryptjs.

6. Formato de comunicación

La API utiliza JSON para recibir y devolver información.

Los métodos HTTP permiten consultar, registrar y gestionar información entre el frontend y el backend.

La comunicación permite mantener separadas la interfaz de usuario, la lógica del servidor y la persistencia de los datos.
