# 🔐 SecGen — Gerador de Identidades e Senhas Seguras

<div align="center">

[![Live Demo](https://img.shields.io/badge/🚀_Live_Demo-nickpass.vercel.app-7c3aed?style=for-the-badge)](https://nickpass.vercel.app/)
[![Licença MIT](https://img.shields.io/badge/Licença-MIT-16a34a?style=for-the-badge)](LICENSE)
[![100% Client-Side](https://img.shields.io/badge/Privacy-100%25_Client--Side-0ea5e9?style=for-the-badge)](#segurança)
[![Feito por @gpsxpc](https://img.shields.io/badge/Autor-@gpsxpc-4B0082?style=for-the-badge&logo=github)](https://github.com/gpsxpc)

**Ferramenta web para geração de senhas criptograficamente seguras e nicknames únicos.**  
Sem backend. Sem coleta de dados. Seus dados nunca saem do seu browser.

[🌐 Acessar a aplicação](https://nickpass.vercel.app/) · [🐛 Reportar Bug](https://github.com/gpsxpc/projeto_nick_pass/issues) · [💡 Sugerir Feature](https://github.com/gpsxpc/projeto_nick_pass/issues)

</div>

---

## 💡 Origem e Ideia

> **Idealizador & Conceito:** [@gpsxpc](https://github.com/gpsxpc)

Este projeto nasceu da necessidade de uma ferramenta de geração de credenciais que fosse **realmente segura**, **100% privada** e sem dependências de servidores externos. A ideia central é usar a mesma abordagem do módulo `secrets` do Python — porém diretamente no browser, sem instalar nada.

---

## ✨ Funcionalidades

| Feature | Descrição |
|---|---|
| 🔑 **Senhas Seguras** | Geração com `crypto.getRandomValues()` e *rejection sampling* para eliminar viés |
| 🧑 **Nicknames Semânticos** | Combina palavras de dicionário interno com caracteres aleatórios |
| ⚙️ **Charset Dinâmico** | Minúsculas, maiúsculas, números e especiais — configurável via checkboxes |
| 📏 **Comprimento Variável** | Slider de 8 a 64 caracteres |
| 📊 **Indicador de Força** | Cálculo de entropia de Shannon em tempo real |
| 📋 **Log de Auditoria** | Registro local via `localStorage`, exportável como `.log` |
| 🔒 **Zero Backend** | Nenhum dado é enviado a servidores. Funciona 100% offline |

---

## 🛡️ Segurança

```
Math.random()           ❌  Pseudoaleatório, previsível, NÃO seguro para senhas
crypto.getRandomValues() ✅  Criptograficamente seguro, padrão W3C, usado pelo SecGen
```

O SecGen implementa **rejection sampling** para garantir distribuição uniforme — sem viés estatístico de módulo — equivalente ao algoritmo interno do módulo `secrets` do Python.

---

## 🗂️ Estrutura do Projeto

```
projeto_nick_pass/
│
├── gerador_seguro.py      # Versão Desktop (Python + CustomTkinter)
├── requirements.txt
│
└── web/                   # Versão Web (Vercel)
    ├── index.html         # SPA com SEO/GEO completo (JSON-LD, OG, Twitter Card)
    ├── style.css          # Design system: Dark Mode + Glassmorphism
    ├── app.js             # Lógica criptográfica + localStorage
    ├── vercel.json        # Headers de segurança + cache
    ├── robots.txt         # Permissões para crawlers e bots de IA
    ├── sitemap.xml        # Mapa de URLs para indexação
    ├── manifest.json      # PWA manifest
    └── og-image.jpg       # Imagem Open Graph (1200×630)
```

---

## 🚀 Deploy (Vercel)

### Via CLI
```bash
npm install -g vercel
cd web/
vercel --prod
```

### Via Dashboard
1. Acesse [vercel.com/new](https://vercel.com/new)
2. Importe este repositório ou arraste a pasta `web/`
3. Clique em **Deploy** → URL pública em segundos

---

## 💻 Versão Desktop (Python)

A versão original roda localmente com interface gráfica em CustomTkinter:

```bash
pip install -r requirements.txt
python gerador_seguro.py
```

**Requisitos:** Python 3.10+, `customtkinter >= 5.2.0`

---

## 🔎 SEO & GEO

O projeto implementa otimização completa para mecanismos de busca e **IA generativa**:

- ✅ JSON-LD Schema: `SoftwareApplication`, `Person`, `FAQPage`, `HowTo`, `WebPage`
- ✅ Open Graph + Twitter Card com imagem 1200×630
- ✅ `robots.txt` autorizando: Googlebot, GPTBot, ClaudeBot, PerplexityBot
- ✅ `sitemap.xml` com `hreflang pt-BR`
- ✅ Headers HTTP: `X-Robots-Tag`, CSP, `X-Frame-Options`

---

## 📄 Licença

Distribuído sob a licença **MIT**. Veja [`LICENSE`](LICENSE) para detalhes.

---

<div align="center">

**Idealizador & Desenvolvedor:** [@gpsxpc](https://github.com/gpsxpc)  
*"Segurança não deveria ser complicada."*

</div>
