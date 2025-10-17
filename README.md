# E-commerce Demo con Next.js y SST

Este es un proyecto de demostración de una aplicación E-commerce full-stack construida con [Next.js](https://nextjs.org) para el frontend y [Serverless Stack (SST)](https://sst.dev) para gestionar la infraestructura como código en AWS.

## Características Principales

- **Infraestructura como Código**: Toda la infraestructura de AWS (base de datos, almacenamiento de archivos, autenticación, etc.) está definida en `sst.config.ts`.
- **Base de Datos NoSQL**: Utiliza **Amazon DynamoDB** para una persistencia de datos rápida y escalable para el CRUD de productos.
- **Almacenamiento de Archivos en S3**: Las imágenes de los productos se suben directamente desde el cliente a un **Amazon S3 Bucket** utilizando URLs pre-firmadas, lo que optimiza el rendimiento.
- **Autenticación sin Contraseña**: La ruta de administración (`/admin`) está protegida por un sistema de autenticación que utiliza **Amazon SES** para enviar códigos de acceso por email, gestionado a través del componente `Auth` de SST.
- **Interfaz Moderna**: Frontend construido con Next.js y React, utilizando Server Components y Server Actions para la lógica de servidor.
- **Tema Oscuro**: La interfaz de usuario tiene un tema oscuro consistente en toda la aplicación para una experiencia visual unificada.

## Prerrequisitos

Antes de comenzar, asegúrate de tener instalado lo siguiente:
- [Node.js](https://nodejs.org/en/) (v18 o superior)
- [npm](https://www.npmjs.com/)
- [AWS CLI](https://aws.amazon.com/cli/)
- Una cuenta de AWS con credenciales configuradas localmente. Puedes seguir [esta guía de SST](https://sst.dev/docs/credentials.html).

## Instalación

1. Clona el repositorio:
   ```bash
   git clone https://github.com/JorgeFi18/sst-demo-aws
   cd sst-demo-aws
   ```

2. Instala las dependencias del proyecto:
   ```bash
   npm install
   ```

## Ejecución en Desarrollo Local

Para levantar el entorno de desarrollo local, que incluye el frontend de Next.js y la conexión en vivo con los recursos de AWS, utiliza el siguiente comando:

```bash
npx sst dev
```

Este comando hará lo siguiente:
- Desplegará la infraestructura en tu cuenta de AWS en un entorno de desarrollo.
- Iniciará un servidor local para la aplicación Next.js en `http://localhost:3000`.
- Conectará tu entorno local con los recursos en la nube, permitiendo que la aplicación funcione como si todo estuviera en tu máquina.

### Primer Uso: Verificación de Email de SES

La primera vez que ejecutes `npx sst dev`, AWS SES intentará verificar la dirección de correo electrónico del remitente especificada en `sst.config.ts`.

1. Revisa la bandeja de entrada del correo configurado como `sender`.
2. Busca un email de "Amazon Web Services" con el asunto "Email Address Verification Request".
3. Haz clic en el enlace de verificación.

**Hasta que no verifiques el email, la función de login no podrá enviar correos.**

## Flujo de Autenticación

1. Intenta navegar directamente a `http://localhost:3000/admin`.
2. Serás redirigido a la página de login.
3. Introduce el **mismo email que verificaste en AWS SES**. Debido a que la cuenta de SES está en modo "sandbox", solo puede enviar correos a direcciones verificadas.
4. Recibirás un correo con un código de acceso.
5. Introduce el código para acceder al panel de administración.

## Despliegue en Producción

Para desplegar la aplicación en un entorno de producción, puedes ejecutar:

```bash
npx sst deploy --stage production
```

**Nota:** Para un entorno de producción real, deberías solicitar a AWS que saque tu cuenta de SES del modo "sandbox" para poder enviar correos a cualquier usuario.
