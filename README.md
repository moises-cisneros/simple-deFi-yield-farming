# 🌾 Simple DeFi Yield Farming

Un sistema completo de **Yield Farming DeFi** implementado en Solidity con Hardhat. Este proyecto incluye contratos inteligentes para staking de LP tokens, distribución de recompensas proporcionales, y funcionalidades avanzadas como comisiones de retiro y tasas de recompensas variables.

## 🚀 Características Principales

### Contratos Inteligentes

- **DAppToken**: Token de recompensas ERC-20 minteable
- **LPToken**: Token LP simulado para hacer staking  
- **TokenFarm**: Contrato principal de yield farming

### Funcionalidades Core

- ✅ Depósito y retiro de LP tokens
- ✅ Distribución proporcional de recompensas
- ✅ Cálculo automático de rewards por tiempo
- ✅ Sistema de eventos para tracking
- ✅ Verificación automática en Etherscan

### Características Bonus 🎁

1. **Modificadores de seguridad**: `hasStaked`, `onlyOwner`, validaciones de entrada
2. **Struct de información de usuario**: Datos organizados con `UserInfo`
3. **Tests comprehensivos**: Suite de pruebas completa (47 tests)
4. **Recompensas variables**: Tasa de recompensas ajustable por el owner
5. **Comisión de retiro**: Fee del 1% en retiros que se acumula para el owner

## 🔐 Configuración de Seguridad

### ⚠️ IMPORTANTE: Configuración Inicial

1. **Copia el archivo de configuración**:

   ```bash
   cp .env.example .env
   ```

2. **Configura tus variables de entorno** en `.env`:
   - `PRIVATE_KEY`: Tu clave privada (SIN 0x)
   - `SEPOLIA_RPC_URL`: URL de RPC para Sepolia
   - `ETHERSCAN_API_KEY`: API key para verificación

3. **NUNCA subas el archivo `.env` a git** - contiene información sensible

### 🛡️ Información de Seguridad

> **⚠️ LEE IMPORTANTE**: Consulta [SECURITY.md](./SECURITY.md) para guías completas de seguridad

## 📦 Instalación

```bash
# Clonar el repositorio
git clone <repo-url>
cd simple-deFi-yield-farming

# Instalar dependencias
yarn install

# Configurar variables de entorno (VER SECCIÓN DE SEGURIDAD ARRIBA)
cp .env.example .env
# Editar .env con tus valores reales
```

## 🛠️ Scripts Disponibles

```bash
# Desarrollo Local
yarn chain                    # Iniciar nodo local de Hardhat
yarn compile                  # Compilar contratos
yarn test                     # Ejecutar tests
yarn deploy                   # Desplegar localmente
yarn demo                     # Demo interactiva

# Testnet (Sepolia)
yarn deploy --network sepolia # Desplegar en Sepolia
yarn verify --network sepolia # Verificar contratos en Etherscan

# Utilidades
yarn generate                 # Generar nueva wallet
yarn account                  # Ver información de cuenta
yarn clean                    # Limpiar artifacts
```

## 🏗️ Arquitectura del Sistema

### DAppToken (Recompensas)

```solidity
// Token ERC-20 para recompensas
// Solo el TokenFarm puede mintear
// Transferible entre usuarios
```

### LPToken (Staking)

```solidity
// Token ERC-20 que simula LP tokens
// Los usuarios hacen staking de estos tokens
// Minteable por el owner para testing
```

### TokenFarm (Core)

```solidity
// Contrato principal de yield farming
// Maneja staking, recompensas y comisiones
// Estructura UserInfo para datos de usuario
// Modificadores de seguridad incluidos
```

## 📊 Flujo de Funcionamiento

1. **Depósito**: Usuario deposita LP tokens en el farm
2. **Staking**: Tokens quedan bloqueados en el contrato
3. **Recompensas**: Se calculan proporcionalmente por bloque
4. **Claim**: Usuario puede reclamar recompensas acumuladas
5. **Retiro**: Usuario puede retirar LP tokens (con fee del 1%)

### Cálculo de Recompensas

```text
recompensas_usuario = (staking_usuario / total_staking) * recompensas_por_bloque * bloques_pasados
```

## 🧪 Testing

El proyecto incluye tests comprehensivos que verifican:

- ✅ Depósitos y retiros correctos
- ✅ Cálculo preciso de recompensas
- ✅ Distribución proporcional
- ✅ Funcionalidades del owner
- ✅ Comisiones de retiro
- ✅ Modificadores de seguridad
- ✅ Eventos emitidos
- ✅ Casos edge

```bash
yarn test
```

### Resultados de Tests

```text
✅ 47 tests passing
✅ 100% funcionalidad implementada
✅ Cobertura completa de casos edge
✅ Validación de eventos y errores
```

## 🎮 Demo Interactiva

Ejecuta una demostración completa del sistema:

```bash
yarn demo
```

La demo incluye:

- Despliegue de contratos frescos
- Simulación de múltiples usuarios
- Depósitos y retiros
- Reclamación de recompensas
- Cambio de tasas de recompensas
- Retiro de comisiones por el owner

## 🔧 Configuración de Red

### Local (Hardhat)

```javascript
// hardhat.config.js ya configurado
// Puerto: 8545
// Chain ID: 31337
```

### Sepolia Testnet

```bash
# Configurar en .env:
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/TU_PROJECT_ID
ETHERSCAN_API_KEY=TU_ETHERSCAN_API_KEY

# Desplegar
yarn deploy --network sepolia

# Verificar
yarn verify --network sepolia
```

### Obtener ETH de Testnet

Para Sepolia testnet:

- [Sepolia Faucet](https://sepoliafaucet.com/)
- [Alchemy Faucet](https://sepoliafaucet.com/)
- [Infura Faucet](https://www.infura.io/faucet/sepolia)

## 🔍 Verificación de Contratos

### Verificación Automática

Durante el deploy en Sepolia, los contratos se verifican automáticamente si tienes configurado `ETHERSCAN_API_KEY`.

### Verificación Manual

```bash
# Verificar todos los contratos
yarn verify --network sepolia

# Verificar solo Token Farm (si hay rate limit)
yarn verify-farm --network sepolia
```

### Enlaces de Etherscan

Una vez verificados, los contratos aparecen con código fuente visible en:

- **Sepolia**: `https://sepolia.etherscan.io/address/[DIRECCION]`
- **Mainnet**: `https://etherscan.io/address/[DIRECCION]`

## 📝 Estructura del Proyecto

```text
├── contracts/              # Contratos inteligentes
│   ├── DappToken.sol      # Token de recompensas
│   ├── LPToken.sol        # Token LP para staking
│   └── TokenFarm.sol      # Contrato principal
├── scripts/               # Scripts de automatización
│   ├── deploy.js          # Deploy con verificación
│   ├── verify.js          # Verificación manual
│   ├── demo.js            # Demo interactiva
│   ├── generate-wallet.js # Generador de wallets
│   └── account.js         # Info de cuenta
├── test/                  # Suite de tests
│   └── TokenFarm.js       # Tests comprehensivos
├── deploys/               # Información de deploys
├── .env.example           # Plantilla de configuración
├── SECURITY.md            # Guía de seguridad
├── COMANDOS.md            # Comandos útiles
└── RESUMEN.md             # Resumen técnico
```

## 🔒 Seguridad

### Modificadores Implementados

- `hasStaked(address)`: Verifica que el usuario tenga staking activo
- `onlyOwner`: Funciones exclusivas del propietario
- Validaciones de entrada en todas las funciones

### Buenas Prácticas

- Uso de OpenZeppelin para contratos estándar
- Emisión de eventos para tracking
- Validaciones exhaustivas
- Tests de edge cases
- Verificación automática de contratos

### Archivos Protegidos

El `.gitignore` protege automáticamente:

- Variables de entorno (`.env*`)
- Información de wallets (`wallet-info.json`)
- Archivos de deploy con direcciones privadas
- Artifacts de compilación
- Cache de desarrollo

## 🚨 Consideraciones de Proxy

Para actualizaciones futuras del contrato TokenFarm, se recomienda implementar un patrón de proxy como:

- OpenZeppelin Upgradeable Contracts
- Transparent Proxy Pattern
- UUPS (Universal Upgradeable Proxy Standard)

## 📋 Recursos Útiles

### Documentación

- [Comandos del Proyecto](./COMANDOS.md)
- [Guía de Seguridad](./SECURITY.md)
- [Resumen Técnico](./RESUMEN.md)

### Enlaces Externos

- [Hardhat Documentation](https://hardhat.org/docs)
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts)
- [Etherscan API](https://docs.etherscan.io/)
- [Sepolia Testnet](https://sepolia.etherscan.io/)

## 🤝 Contribución

1. Fork el proyecto
2. Crea una rama feature (`git checkout -b feature/AmazingFeature`)
3. Commit tus cambios (`git commit -m 'Add some AmazingFeature'`)
4. Push a la rama (`git push origin feature/AmazingFeature`)
5. Abre un Pull Request

### Lineamientos de Contribución

- Asegurar que todos los tests pasen
- Mantener cobertura de tests al 100%
- Seguir las convenciones de código
- Actualizar documentación si es necesario
- Nunca subir información sensible

## 📄 Licencia

Distribuido bajo la licencia MIT. Ver `LICENSE` para más información.

## 📞 Contacto

Proyecto: [https://github.com/moises-cisneros/simple-deFi-yield-farming](https://github.com/moises-cisneros/simple-deFi-yield-farming)

---

**⚠️ Disclaimer**: Este es un proyecto educativo. Usar con precaución en producción y considerar auditorías de seguridad profesionales antes de manejar fondos reales.
