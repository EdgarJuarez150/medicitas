# MediCitas

App móvil para administrar las citas de un consultorio pequeño: agenda por doctor con horarios de 30 minutos, pacientes, confirmación y asistencia, contacto por llamada o WhatsApp, recordatorios y ubicación de la clínica. Tiene 3 roles: **administrador**, **recepción** y **doctor**. Proyecto integrador de **Programación Móvil** (ITES Zamora).

- **App** (`/src`): React Native + Expo SDK 58 (Expo Go), TypeScript, React Native Paper, patrón MVVM.
- **Backend** (`/supabase`): Supabase — PostgreSQL con seguridad por rol (RLS), Auth (contraseñas con bcrypt), tiempo real y una Edge Function para las cuentas.
- **Base de datos**: `supabase/esquema.sql`.
- **Planeación**: [tablero de Azure DevOps](https://dev.azure.com/L23010268/medicitas/_boards).

## Descargar la app (Android)

**APK:** https://expo.dev/accounts/edgarra0/projects/medicitas/builds/3378543a-f38c-469e-9660-5dd76add94f8

1. Abre el enlace **desde un celular Android** (o escanea el QR de esa página) y toca **Install**.
2. Si el celular lo pide, permite **instalar apps de fuentes desconocidas** para el navegador.
3. Abre **MediCitas** y entra con tu usuario (ver *Primer uso*).

Requisitos: Android 7.0 o superior, conexión a internet y permitir notificaciones (para los recordatorios). El APK no funciona en iPhone; ahí se usa Expo Go (ver abajo). En Android el mapa de Ubicación se dibuja con el mapa de calles de Esri (no necesita clave de Google Maps); el botón **Cómo llegar** abre Google Maps con la ruta.

## Requisitos (para correr el código)

- Node.js 20 o superior.
- Una cuenta gratis en [supabase.com](https://supabase.com).
- Un celular con **Expo Go** (App Store o Play Store) conectado a la **misma red** que la computadora.

## 1. Base de datos (Supabase)

1. Crea un proyecto en Supabase.
2. En **SQL Editor** ejecuta todo `supabase/esquema.sql` (tablas, reglas, funciones, permisos y tiempo real).
3. En **Authentication → Sign In / Providers** desactiva el registro público y la confirmación de correo.
4. En **Authentication → Users → Add user** crea `admin@medicitas.app` con una contraseña y marca *Auto Confirm User*. Esa cuenta queda como administrador.
5. En **Edge Functions** crea una función llamada exactamente `administrar-usuarios`, pega el código de `supabase/functions/administrar-usuarios/index.ts` y desactiva *Verify JWT*.

## 2. App

```bash
npm install
```

Copia `.env.example` como `.env` y pon la **Project URL** y la **anon key** de Supabase (*Project Settings → API*):

```
EXPO_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
```

```bash
npx expo start -c
```

Escanea el código QR con Expo Go.

## 3. Primer uso

1. Entra con el usuario `admin` y la contraseña que creaste.
2. Crea las cuentas de recepción y de los doctores (con su especialidad, horario y días). La contraseña genérica es `MediCitas2026`; cada persona la cambia la primera vez que entra.
3. Recepción registra pacientes y agenda citas; el doctor ve solo las suyas y marca la asistencia.

## Generar un APK nuevo

```bash
npm install -g eas-cli
eas login
eas env:create --name EXPO_PUBLIC_SUPABASE_URL --value "..." --environment preview --visibility plaintext
eas env:create --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value "..." --environment preview --visibility plaintext
eas build -p android --profile preview
```

## Estructura

```
App.tsx              navegación por rol
src/models/          datos, reglas y conexión con Supabase
src/viewmodels/      lógica de cada pantalla
src/views/           pantallas
src/components/      componentes reutilizables
supabase/            esquema SQL y Edge Function
```

> El archivo `.env` no se sube a GitHub. La rama `version-sqlite` tiene la versión anterior con base de datos local.
