# Tasks

- [x] Replace sequential room-card writes with a single atomic batch operation.
- [x] Remove the same per-city request pattern from administrative room imports.
- [x] Deploy both update functions; verify 254 cities and 1,079 shifts in 53 ms with read-back and rollback tests.
- [x] Verify regression tests and review automatic/manual updates, dashboard reads, templates, and realtime refresh.

- [x] Simplify the room-conference template to one shift column.
- [x] Parse multiple weekdays separated by spaces in the same cell.
- [x] Verify spreadsheet import and template download.
- [x] Fix the room-conference upload area's click target.
- [x] Verify the file picker opens when clicking the text.

## Integração personalizada com o Google Drive
- [x] Criar associações persistentes entre pastas do Drive e unidades, restritas a administradores.
- [x] Implementar autenticação da conta de serviço, listas paginadas, cache, categorias e downloads protegidos.
- [x] Integrar Drive e armazenamento atual na página de documentos, com pesquisa, filtros e origem.
- [x] Criar diagnóstico e associação manual no painel administrativo.
- [x] Testar recusa sem sessão, bloqueio de não administradores, concessões/RLS e regressões.
- [ ] Validar listagem real de Abaetetuba_PA e download real de PDF — bloqueado pelo 403 do Drive; a pasta precisa ser compartilhada como leitura com a conta de serviço. Os créditos do workspace acabaram durante esta validação.