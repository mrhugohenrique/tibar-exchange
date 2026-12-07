# Sistema de Conversão de Moedas - Mercado de Wefin

## 📖 Sobre o Projeto

Este é um sistema de conversão de moedas desenvolvido para o **Mercado de Pulgas dos Mil Saberes** na cidade de Wefin, Reino de SRM. O sistema permite a conversão entre **Ouro Real** e **Tibar**, facilitando o comércio entre os habitantes do reino e os anãos comerciantes das montanhas distantes.

**Taxa de Conversão:** 1 Ouro Real = 2,5 Tibares (variável conforme demanda do mercado)

![Tibar Exchange](src/assets/icon/money.png)

## 🚀 Funcionalidades

### 💱 Painel de Conversão
- **Consulta de Taxas:** Visualização da taxa atual de conversão
- **Atualização de Taxa:** Modal para edição da taxa de câmbio
- **Conversão de Moedas:** Formulário para conversão entre Ouro Real e Tibar
- **Validações:** Verificação de valores negativos e campos obrigatórios
- **Troca Rápida:** Botão para inverter moedas de origem e destino

### 📊 Histórico de Transações
- **Tabela Interativa:** Exibição de todas as transações realizadas
- **Filtros Avançados:** 
  - Por data da transação (início e fim)
  - Por intervalo de valores (mínimo e máximo)
- **Paginação:** Navegação eficiente entre páginas de resultados
- **Detalhes da Transação:** Modal com informações completas da transação

### 🎨 Design e UX
- **Design Responsivo:** Otimizado para desktop, tablet e mobile
- **Animações Suaves:** Micro-interações e transições elegantes
- **Loading States:** Indicadores visuais durante operações assíncronas
- **Notificações:** Toasts informativos para feedback do usuário

## 🛠️ Tecnologias Utilizadas
- **Angular 20** - Framework principal
- **TypeScript** - Linguagem de programação
- **Tailwind CSS** - Framework de estilos
- **NGX-Toastr** - Sistema de notificações
- **Angular CDK** - Componentes de interface
- **RxJS** - Programação reativa
- **Jasmine/Karma** - Testes unitários

## 📦 Instalação e Execução

### Pré-requisitos
- Node.js (versão 18 ou superior)
- npm ou yarn

### Passos para instalação

1. **Clone o repositório:**
```bash
git clone https://github.com/mrhugohenrique/tibar-exchange.git
cd tibar-exchange
```

2. **Instale as dependências:**
```bash
npm install
```

3. **Execute o projeto em modo de desenvolvimento:**
```bash
npm start
```

4. **Acesse a aplicação:**
Abra seu navegador e vá para `http://localhost:4200`

### Scripts Disponíveis

```bash
# Iniciar servidor de desenvolvimento
npm start

# Compilar o projeto para produção
npm run build

# Executar testes unitários
npm test

```

## 🧪 Testes
O projeto inclui **testes unitários abrangentes** cobrindo mais de **80% do código**, incluindo:

### Componentes Testados
- **Componentes:** CurrencyConverter e TransactionHistory
  - Validações de formulário
  - Interações do usuário
  - Gerenciamento de estado local
  - Integração com serviços

### Modais Testados
- **Modais:** UpdateRateModal e TransactionDetailModal
  - Abertura e fechamento
  - Validações específicas
  - Comunicação com componentes pai

### Casos de Teste Cobertos
- **Modelos:** Validação de tipos e interfaces
- **Validações:** Formulários e entrada de dados
- **Estados de Loading:** Operações assíncronas
- **Tratamento de Erros:** Cenários de falha
- **Performance:** Otimizações e memory leaks


## 📁 Estrutura do Projeto

```
src/
├── app/
│   ├── data/
│   │   └── database.ts             # Dados mockados para transações
│   ├── pages/
│   │   ├── currency-converter/     # Componente de conversão de moedas
│   │   │   └── update-rate-modal/  # Modal para atualização de taxa
│   │   └── transaction-history/    # Componente de histórico de transações
│   │       └── transaction-detail-modal/ # Modal de detalhes da transação
│   ├── services/
│   │   ├── currency.service.ts     # Serviço principal de conversão e transações
│   │   ├── loading.service.ts      # Serviço de gerenciamento de estados de loading
│   │   └── mock-data.service.ts    # Serviço de dados mockados
│   └── shared/
│       ├── components/
│       │   ├── header/             # Componente de cabeçalho
│       │   ├── loading/            # Componente de indicador de carregamento
│       │   └── paginated-table/    # Componente de tabela com paginação
│       ├── directives/
│       │   └── numeric-decimal.directive.ts # Diretiva para campos numéricos
│       ├── interfaces/             # Interfaces compartilhadas
│       ├── models/
│       │   └── currency.model.ts   # Modelos de dados para moedas e transações
│       └── pipes/                  # Pipes para formatação
├── assets/                         # Recursos estáticos (ícones, imagens)
├── main.ts                         # Ponto de entrada da aplicação
└── styles.scss                     # Estilos globais
```

## 📄 Licença
Este projeto está licenciado sob a licença MIT - veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👨‍💻 Autor
**Hugo Henrique**
- GitHub: [@mrhugohenrique](https://github.com/mrhugohenrique)
- LinkedIn: [linkedin.com/in/mrhugohenrique](https://www.linkedin.com/in/mrhugohenrique/)