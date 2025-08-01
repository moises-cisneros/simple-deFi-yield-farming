# Guía de Comandos Yarn

## Scripts Principales

### 🔐 Gestión de Wallets

```bash
# Generar nueva wallet con clave privada y mnemonic
yarn generate
```

```bash
# Verificar configuración de cuenta y balances
yarn account
```

### 🏗️ Desarrollo Local

```bash
# Iniciar nodo local de Hardhat (puerto 8545)
yarn chain
```

```bash
# Compilar contratos inteligentes
yarn compile
```

```bash
# Desplegar contratos en red local
yarn deploy
```

```bash
# Ejecutar tests
yarn test
```

### 🌐 Despliegue en Testnet

```bash
# Desplegar contratos en Sepolia testnet
yarn deploy --network sepolia
```

### 🔍 Verificación de Contratos

```bash
# Verificar contratos en Etherscan (después del deploy)
yarn verify --network sepolia
```

```bash
# Verificación manual individual
npx hardhat verify --network sepolia DIRECCION_CONTRATO "constructor_arg1" "constructor_arg2"
```

**Ejemplo de verificación manual:**

```bash
# DApp Token (constructor: deployer address)
npx hardhat verify --network sepolia 0x123... "0xDeployerAddress"

# LP Token (constructor: deployer address)  
npx hardhat verify --network sepolia 0x456... "0xDeployerAddress"

# Token Farm (constructor: dappToken address, lpToken address)
npx hardhat verify --network sepolia 0x789... "0xDappTokenAddress" "0xLpTokenAddress"
```

### 🧹 Utilidades

```bash
# Limpiar artifacts de compilación
yarn clean
```

```bash
# Generar reporte de cobertura de tests
yarn coverage
```

## Flujo de Trabajo Recomendado

### Para Desarrollo Local

1. **Configurar entorno:**

   ```bash
   yarn generate          # Generar wallet
   yarn account          # Verificar configuración
   ```

2. **Desarrollo:**

   ```bash
   yarn chain            # En terminal 1: iniciar nodo
   yarn compile          # En terminal 2: compilar
   yarn test             # Ejecutar tests
   yarn deploy           # Desplegar localmente
   ```

### Para Testnet (Sepolia)

1. **Preparar:**
   - Configurar `SEPOLIA_RPC_URL` en `.env`
   - Configurar `ETHERSCAN_API_KEY` en `.env` (para verificación)
   - Obtener ETH de testnet en <https://sepoliafaucet.com/>
   - Verificar balance: `yarn account`

2. **Desplegar:**

   ```bash
   yarn deploy --network sepolia
   ```

3. **Verificar (si no se hizo automáticamente):**

   ```bash
   yarn verify --network sepolia
   ```

## 📋 Configuración de API Keys

### Etherscan API Key

Para verificar contratos en Etherscan:

1. Ve a <https://etherscan.io/apis>
2. Crea una cuenta y obtén tu API key
3. Agrégala a tu `.env`:

```env
ETHERSCAN_API_KEY=TU_API_KEY_AQUI
```

### Infura RPC URL

Para conectar a Sepolia:

1. Ve a <https://infura.io/>
2. Crea un proyecto
3. Obtén la URL de Sepolia
4. Agrégala a tu `.env`:

```env
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/TU_PROJECT_ID
```

## 🔍 Verificación de Contratos

### ¿Por qué verificar contratos?

- **Transparencia**: Los usuarios pueden ver el código fuente
- **Confianza**: Verificación de que el código es el correcto
- **Interacción**: Etherscan puede mostrar funciones y eventos
- **Debugging**: Mejor información de errores y transacciones

### Proceso de Verificación

1. **Automática**: Durante el deploy en Sepolia (si tienes API key)
2. **Manual**: Con `yarn verify --network sepolia`
3. **Individual**: Con comandos `npx hardhat verify` específicos

### Solución de Problemas

Si la verificación falla:

1. **Espera**: Aguarda 1-2 minutos después del deploy
2. **API Key**: Verifica que `ETHERSCAN_API_KEY` esté configurado
3. **Red**: Asegúrate de estar en la red correcta
4. **Constructor**: Verifica que los argumentos del constructor sean correctos

## Estados de los Scripts

✅ **yarn chain** - Funciona correctamente
✅ **yarn deploy** - Funciona correctamente  
✅ **yarn generate** - Funciona correctamente
✅ **yarn account** - Funciona correctamente
✅ **yarn compile** - Funciona correctamente

## Archivos Generados

- `wallet-info.json` - Información encriptada de la wallet
- `.env.example` - Plantilla de variables de entorno
- `deploys/` - Información de despliegues por red
- `artifacts/` - Artifacts de compilación de Solidity
- `cache/` - Cache de Hardhat

## Variables de Entorno Requeridas

```env
PRIVATE_KEY=0x...                           # Clave privada (con 0x)
SEPOLIA_RPC_URL=https://sepolia.infura.io/v3/...  # RPC de Sepolia
ETHERSCAN_API_KEY=...                       # Para verificación (opcional)
```
