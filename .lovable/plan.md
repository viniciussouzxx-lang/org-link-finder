# Corrigir dropdown de cidades vazio no Dashboard Acadêmico

## Causa
A última correção de segurança revogou o `EXECUTE` da função `public.get_distinct_cidades()` para os roles `anon` e `authenticated`. O frontend (`useCidades` em `src/hooks/useDashboardData.ts`) chama `supabase.rpc("get_distinct_cidades")` com a chave anon e recebe:

```
{"code":"42501","message":"permission denied for function get_distinct_cidades"}
```

Por isso o dropdown não lista nenhuma cidade e nenhum dado aparece. A tabela `dashboard_data` e a RLS continuam ok (SELECT público), apenas a função RPC perdeu a permissão.

## Correção
Migração SQL única restaurando a permissão (a função já é `SECURITY DEFINER` com `search_path = public`, então é seguro):

```sql
GRANT EXECUTE ON FUNCTION public.get_distinct_cidades() TO anon, authenticated;
```

Nenhuma mudança de frontend é necessária — assim que o GRANT for aplicado, `useCidades` volta a popular o dropdown e o restante do dashboard volta a funcionar normalmente.

## Validação
- Após aplicar, testar `POST /rest/v1/rpc/get_distinct_cidades` com a anon key deve retornar a lista de cidades (200).
- Abrir o Dashboard Acadêmico: dropdown listando cidades, e ao selecionar uma cidade os cards/gráficos carregam.
