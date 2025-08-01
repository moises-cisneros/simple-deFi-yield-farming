# 🔐 Guía de Seguridad - DeFi Yield Farming

## ⚠️ INFORMACIÓN CRÍTICA DE SEGURIDAD

### 🚨 NUNCA Subir a Git

Los siguientes archivos contienen información sensible y **NUNCA** deben ser subidos a repositorios públicos:

- ✅ `.env` - Contiene claves privadas y API keys
- ✅ `wallet-info.json` - Información de wallets generadas
- ✅ `private-key.txt` - Archivos de claves privadas
- ✅ `mnemonic.txt` - Frases semilla de wallets
- ✅ Cualquier archivo en `/keystore/` o `/wallets/`

### 🛡️ Configuración de .gitignore

El proyecto incluye un `.gitignore` robusto que protege:

- Variables de entorno (`.env*`)
- Información de wallets
- Archivos de deploy (pueden contener direcciones del deployer)
- Artifacts de compilación
- Cache de desarrollo

### 🔑 Gestión de Claves Privadas

#### ✅ Buenas Prácticas

- **Usar wallets separadas** para desarrollo vs. producción
- **Nunca** hardcodear claves privadas en el código
- **Usar variables de entorno** para información sensible
- **Generar wallets de testnet** específicas para desarrollo

#### ❌ Evitar

- Subir archivos `.env` a git
- Compartir claves privadas por chat/email
- Usar la misma wallet para mainnet y testnet
- Dejar claves privadas en código de producción

### 🌐 Configuración de Redes

#### Red Local (Desarrollo)

```bash
# Segura - solo local
yarn chain
yarn deploy
```

#### Testnet (Sepolia)

```bash
# Usar solo ETH de testnet
yarn deploy --network sepolia
```

#### ⚠️ Mainnet (Producción)

- **Auditar contratos** antes del deploy
- **Usar hardware wallets** para claves importantes
- **Verificar** todas las configuraciones
- **Probar primero** en testnet

### 🔍 Verificación de Contratos

La verificación es **obligatoria** para:

- **Transparencia** del código
- **Confianza** de los usuarios
- **Debugging** más fácil
- **Interacción** pública

### 📋 Checklist Pre-Deploy

Antes de cada deploy a producción:

- [ ] Contratos auditados
- [ ] Tests pasando al 100%
- [ ] Variables de entorno configuradas
- [ ] Red objetivo confirmada
- [ ] Suficiente ETH para gas
- [ ] API keys de verificación configuradas
- [ ] Backup de claves privadas seguro

### 🚨 En Caso de Compromiso

Si sospechas que una clave privada fue comprometida:

1. **Parar inmediatamente** cualquier operación
2. **Transferir fondos** a una wallet segura
3. **Revocar permisos** en contratos si es posible
4. **Generar nuevas claves** para futuro desarrollo
5. **Revisar logs** para actividad sospechosa

### 📞 Recursos de Ayuda

- [Ethereum Security Best Practices](https://consensys.github.io/smart-contract-best-practices/)
- [OpenZeppelin Security Center](https://www.openzeppelin.com/security-audits)
- [Hardhat Security Guide](https://hardhat.org/tutorial/debugging-with-hardhat-network.html)

---

**Recuerda**: La seguridad en blockchain es responsabilidad de todos. Una clave privada comprometida puede resultar en pérdida total de fondos.
