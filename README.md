# obdavcen.si

**Live: [obdavcen.si](https://obdavcen.si)**

A Slovenian tax calculator for freelancers and remote workers. Enter your yearly
revenue and expenses and it compares how much you pay in taxes and contributions,
and how much you keep, as a **normirani s. p.**, a regular **s. p.**, a
**d. o. o.** with different salary/dividend strategies, employment by a **foreign
employer**, or a **podjemna/avtorska pogodba**. If you already have a job, it
also shows **popoldanski s. p.** (regular and normirani) and a dividends-only
d. o. o.

> Kalkulator davkov za samostojne podjetnike in delavce na daljavo. Primerja
> normirani s. p., s. p. in d. o. o. ter pokaže, katera oblika se pri tvojih
> prihodkih in stroških najbolj splača.

[![obdavcen.si screenshot](docs/screenshot.png)](https://obdavcen.si)

## Features

- Side-by-side comparison of normirani s. p., s. p., d. o. o. (maximum salary,
  minimum salary with maximum dividends, or a custom gross salary), employment
  by a foreign employer, and podjemna/avtorska pogodba
- Options for people who keep their job: popoldanski s. p., normirani
  popoldanski s. p., and a d. o. o. paying only dividends. These count only the
  extra tax caused on top of the salary, so they are shown as cards but not in
  the chart.
- Chart of the effective tax rate across income levels, highlighting the most
  efficient option at each point
- [Stock and ETF tax page](https://obdavcen.si/davek-na-delnice-in-etf): a
  planner for capital gains tax by holding period (regular account vs. INR) and
  answers to common questions, each linked to its official source
- Detailed breakdown of prispevki (social security contributions), dohodnina
  (income tax), and corporate tax for each option
- Extra settings: last year's contributions, meal and travel allowances, regres,
  božičnica, performance bonus, additional pension insurance, and other tax relief
- Tax constants per year (2025, 2026), each with links to official sources
- Explainer articles (in Slovenian) on how to pay yourself out under each entity type, including popoldanski s. p.

The calculator, the news page and the stock and ETF page are in Slovenian (at
`/`) and English (under `/en`). The articles are in Slovenian only.

> [!WARNING]
> The calculations are informative only and may contain mistakes. They are not
> tax advice. Talk to an accountant before making decisions.

## Development

Requires Node.js 22.22+ and Yarn 1.

```sh
yarn install
yarn dev        # http://localhost:5173
```

Other commands:

```sh
yarn lint       # ESLint
yarn typecheck  # react-router typegen + tsc
yarn build      # production build
yarn start      # serve the production build
```

### Docker

```sh
docker build -t obdavcen .
docker run -p 3000:3000 obdavcen
```

## How it works

Built with [React Router](https://reactrouter.com) (framework mode, Vite), React,
TypeScript, Tailwind CSS + DaisyUI, [visx](https://airbnb.io/visx/) for charts,
and MDX for articles.

```
app/
├─ constants/<year>/   # Tax brackets, contribution rates, relief amounts per year
├─ utils/taxCalculator/ # One calculator per entity type
├─ utils/prispevki.ts  # Social security contributions
├─ utils/dohodnina.ts  # Progressive income tax and relief
├─ utils/taxModes.ts   # Registry of entity types used by the chart and cards
├─ i18n/locales/       # Translations: sl.po and en.po
├─ routes/             # Pages and MDX articles (izplacilo.*.mdx)
└─ ui/                 # Shared components and page components
```

### Translations

UI text lives in two gettext catalogs, `app/i18n/locales/sl.po` and `en.po`.
Each `msgid` is a stable key and each `msgstr` is an ICU-style message with
`{values}`, plurals and `<tags>` for rich text. A small Vite plugin in
`tools/i18n/` validates and precompiles them at build time, with no runtime
dependency: every key must exist in both languages with the same values, and
Slovenian plurals must cover all four forms. A page only ships the messages of
its own language, and a page's own long texts (such as the stock and ETF page's)
only ship with that page.

After editing a catalog, run `yarn i18n` (or keep `yarn dev` running) to
regenerate `app/i18n/messages.generated.ts`, which types `t()` and `<T>`.

To add a new tax year, copy the latest folder in `app/constants/`, update the
values (with sources in comments), and register it in `app/constants/index.ts`.

See [CLAUDE.md](CLAUDE.md) and [CONVENTIONS.md](CONVENTIONS.md) for code
conventions, and [DIRECTIONS.md](DIRECTIONS.md) for writing articles.

## Contributing

Spotted a wrong number or an outdated rate? Open an issue or a pull request,
ideally with a link to the official source (FURS, ZPIZ, zakonodaja.com, ...).

## License

[AGPL-3.0](LICENSE). If you run a modified version of this app as a public
service, you must publish your source code.
