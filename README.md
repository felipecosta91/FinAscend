# Contas - App React Native com SQLite

Aplicativo de controle de receitas e despesas desenvolvido com React Native e Expo SQLite.

## 📱 Funcionalidades

- ✅ Adicionar transações (receitas e despesas)
- ✅ Visualizar lista de transações
- ✅ Excluir transações
- ✅ Calcular saldo automaticamente
- ✅ Armazenamento local com SQLite
- ✅ Interface em português

## 🛠️ Tecnologias

- **React Native** - Framework para desenvolvimento mobile
- **Expo** - Plataforma para facilitar o desenvolvimento
- **TypeScript** - Superset JavaScript com tipagem estática
- **expo-sqlite** - Biblioteca para SQLite no Expo

## 📁 Estrutura do Projeto

```
contas/
├── src/
│   ├── types/
│   │   └── Transaction.ts      # Tipos TypeScript
│   └── services/
│       └── DatabaseService.ts  # Serviço de banco de dados
├── App.tsx                     # Componente principal
├── app.json                    # Configuração do Expo
├── package.json                # Dependências
└── tsconfig.json               # Configuração TypeScript
```

## 🚀 Como Executar

### Pré-requisitos

- Node.js instalado
- npm ou yarn
- Expo Go app instalado no celular (para testar)

### Instalação

```bash
# Instalar dependências
npm install

# Iniciar o projeto
npm start
```

### Testando

Após executar `npm start`, você pode:

1. **No celular**: Escanear o QR code com o app Expo Go
2. **No emulador iOS**: Pressionar `i`
3. **No emulador Android**: Pressionar `a`
4. **No navegador**: Pressionar `w`

## 💾 Banco de Dados

O app utiliza SQLite para armazenar as transações localmente no dispositivo.

### Estrutura da Tabela

```sql
CREATE TABLE transactions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  description TEXT NOT NULL,
  amount REAL NOT NULL,
  type TEXT NOT NULL,
  date TEXT NOT NULL,
  category TEXT
);
```

## 🎨 Interface

O app possui:

- **Card de saldo**: Mostra receitas, despesas e saldo total
- **Formulário**: Para adicionar novas transações
- **Lista**: Exibe todas as transações com opção de excluir

## 📝 API do DatabaseService

```typescript
// Inicializar banco de dados
await databaseService.init();

// Adicionar transação
await databaseService.addTransaction({
  description: 'Salário',
  amount: 5000,
  type: 'income',
  date: new Date().toISOString(),
});

// Buscar todas as transações
const transactions = await databaseService.getAllTransactions();

// Buscar transação por ID
const transaction = await databaseService.getTransactionById(1);

// Atualizar transação
await databaseService.updateTransaction(1, {
  description: 'Salário atualizado',
  amount: 5500,
  type: 'income',
  date: new Date().toISOString(),
});

// Excluir transação
await databaseService.deleteTransaction(1);

// Obter saldo
const balance = await databaseService.getBalance();
// { income: 5000, expense: 1200, balance: 3800 }

// Limpar todas as transações
await databaseService.clearAllTransactions();
```

## 🔄 Scripts Disponíveis

```bash
npm start      # Inicia o servidor de desenvolvimento
npm run android # Abre no emulador Android
npm run ios    # Abre no simulador iOS
npm run web    # Abre no navegador
```

## 📦 Dependências Principais

- `expo` - Framework Expo
- `expo-sqlite` - SQLite para React Native
- `react-native` - Framework React Native
- `typescript` - Suporte a TypeScript

## 🤝 Contribuindo

Sinta-se à vontade para contribuir com melhorias:

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/MinhaFeature`)
3. Commit suas mudanças (`git commit -m 'Adiciona MinhaFeature'`)
4. Push para a branch (`git push origin feature/MinhaFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto é de código aberto e está disponível para uso livre.

## 🐛 Troubleshooting

### Erro ao iniciar o banco de dados

Se você encontrar erros relacionados ao SQLite, certifique-se de que:
- Está usando uma versão compatível do Expo
- As dependências estão instaladas corretamente

### App não carrega no celular

- Verifique se o celular e o computador estão na mesma rede
- Recarregue o app no Expo Go

---

Desenvolvido com ❤️ usando React Native e Expo
