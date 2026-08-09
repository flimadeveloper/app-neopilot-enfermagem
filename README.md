# NeoPilot Enfermagem

PWA unificado para plantão neonatal, reunindo:

- painel de RNs e prioridades do plantão;
- geração local de evolução e prescrição de enfermagem;
- manual de bolso com busca, favoritos, fluxos e referências;
- checklist por perfil profissional;
- escala mensal e registro de plantões extras;
- anotações locais e instalação/offline via PWA.

## Executar localmente

Sirva a pasta por HTTP para testar service worker e instalação:

```bash
python3 -m http.server 8080
```

Depois abra `http://localhost:8080` a partir desta pasta.

## Observação clínica

O app é um protótipo local. Não substitui prontuário, prescrição, treinamento, POP institucional, farmacêutico, neonatologista, CCIH ou diretrizes vigentes. Revise qualquer rascunho antes de uso assistencial.
