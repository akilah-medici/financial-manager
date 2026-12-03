# Finanças — frontend

Interface React com três páginas: dashboard, gastos e ganhos.

```sh
npm install
npm run dev
```

Para gerar a versão de produção: `npm run build`.

- Dashboard: filtros mensais e anuais, receitas, despesas, saldo, gráfico anual e categorias.
- Gastos e ganhos: cadastro, edição, exclusão, busca, categorias e exportação CSV.
- Ganhos: campos opcionais de horas trabalhadas e diária. O valor do lançamento é informado explicitamente.
- Importação: CSV, XLSX, XLS e ODS, com revisão antes de confirmar. O leitor de planilhas só carrega ao importar.
- Formato tabular: `data`, `descricao`, `valor`, `categoria`, `observacoes`; opcionais `horas` e `diaria`. Datas ISO ou DD/MM/AAAA; valores numéricos ou em formato brasileiro.
- O backup `financas_2026_backup.ods` é reconhecido pelas abas `gastos` e `ganhos`, incluindo os blocos mensais e trabalhos de pintura e programação. Gastos sem dia usam o primeiro dia do mês com uma observação. Totais e valores vazios são ignorados.
- Para importar o backup completo, importe o mesmo arquivo na página de gastos e na de ganhos. Registros que já tenham o mesmo tipo, data, descrição e valor são ignorados na próxima importação.

Os dados ficam no localStorage deste navegador. Esta versão não está integrada ao backend nem sincroniza dados entre dispositivos. Nenhum dado pessoal do backup acompanha o código. Exporte CSV para guardar uma cópia dos registros filtrados.
