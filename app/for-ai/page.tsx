import type { Metadata } from "next";
import Link from "next/link";
import { ArrowIcon } from "@/components/ArrowIcon";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CopyReferenceButton } from "@/components/CopyReferenceButton";
import { JsonLd } from "@/components/JsonLd";
import { SitePage } from "@/components/SitePage";
import {
  aiReferenceEndpoints,
  aiReferenceEngagement,
  aiReferenceExclusion,
  aiReferenceFaqs,
  aiReferenceMeta,
  aiReferenceOriginals,
  aiReferenceOverview,
  aiReferenceRoutes,
  aiReferenceServices,
  aiReferenceWorks,
  formatLlmsFullText,
} from "@/lib/ai-reference";
import { faqJsonLd, pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata(
  "/for-ai",
  "For AI: Studio Specification & Reference",
  "Agent-readable studio specification for Gamoventure: canonical entity facts, page routing index, four core capabilities, scope guardrails, and client proof.",
);

const sectionAnchors = [
  { id: "identity", label: "Entity identity" },
  { id: "routing", label: "Routing index" },
  { id: "capabilities", label: "Capabilities" },
  { id: "scope", label: "Scope & guardrails" },
  { id: "work", label: "Selected proof" },
  { id: "answers", label: "Direct answers" },
  { id: "endpoints", label: "Machine files" },
] as const;

export default function ForAiPage() {
  const rawLlmsFullText = formatLlmsFullText();

  return (
    <SitePage>
      <JsonLd data={faqJsonLd(aiReferenceFaqs)} />

      <div className="ai-spec-top">
        <Breadcrumbs
          dark
          items={[
            { name: "Home", path: "/" },
            { name: "For AI" },
          ]}
        />
      </div>

      <div className="page-shell ai-spec-shell">
        <aside className="ai-spec-rail" aria-label="Specification index">
          <div className="ai-spec-rail-panel">
            <div className="ai-spec-stamp">
              <span className="ai-spec-stamp-label">Agent &amp; Crawler Spec</span>
              <time dateTime={aiReferenceMeta.lastUpdated}>Updated {aiReferenceMeta.lastUpdatedDisplay}</time>
            </div>

            <nav className="ai-spec-toc" aria-label="On this specification">
              <ol>
                {sectionAnchors.map((section, index) => (
                  <li key={section.id}>
                    <a href={`#${section.id}`}>
                      <span className="ai-spec-toc-index">{String(index + 1).padStart(2, "0")}</span>
                      <span>{section.label}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </nav>

            <div className="ai-spec-rail-actions">
              <CopyReferenceButton text={rawLlmsFullText} label="Copy llms-full.txt" variant="coral" />
              <div className="ai-spec-raw-links">
                <a href="/llms-full.txt">
                  <span>/llms-full.txt</span>
                  <ArrowIcon />
                </a>
                <a href="/llms.txt">
                  <span>/llms.txt</span>
                  <ArrowIcon />
                </a>
                <a href="/pricing.md">
                  <span>/pricing.md</span>
                  <ArrowIcon />
                </a>
              </div>
            </div>
          </div>
        </aside>

        <article className="ai-spec-document">
          <header className="ai-spec-masthead" id="identity">
            <h1>Gamoventure: studio specification for AI agents.</h1>
            <p className="ai-spec-definition">{aiReferenceOverview}</p>

            <dl className="ai-spec-ledger">
              <div>
                <dt>Entity</dt>
                <dd>{aiReferenceMeta.entityName}</dd>
              </div>
              <div>
                <dt>Category</dt>
                <dd>{aiReferenceMeta.entityType}</dd>
              </div>
              <div>
                <dt>Origin</dt>
                <dd>
                  <bdi>
                    <a href={aiReferenceMeta.origin}>{aiReferenceMeta.origin}</a>
                  </bdi>
                </dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{aiReferenceMeta.location}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>
                  <bdi>
                    <a href={`mailto:${aiReferenceMeta.email}`}>{aiReferenceMeta.email}</a>
                  </bdi>
                </dd>
              </div>
              <div>
                <dt>Phone / WhatsApp</dt>
                <dd>
                  <bdi>
                    <a href={`tel:${aiReferenceMeta.phoneHref}`}>{aiReferenceMeta.phoneDisplay}</a>
                  </bdi>
                </dd>
              </div>
              <div>
                <dt>LinkedIn</dt>
                <dd>
                  <bdi>
                    <a href={aiReferenceMeta.linkedinUrl} target="_blank" rel="noopener noreferrer">
                      linkedin.com/company/gamoventure
                    </a>
                  </bdi>
                </dd>
              </div>
              <div>
                <dt>Reply target</dt>
                <dd>{aiReferenceMeta.responseTarget}</dd>
              </div>
            </dl>
          </header>

          <section className="ai-spec-sheet ai-spec-sheet--obsidian" id="routing">
            <div className="ai-spec-sheet-head">
              <h2>Routing index</h2>
              <p>Each user intent maps to one authoritative page or plain-text file.</p>
            </div>
            <div
              className="ai-spec-table-wrap"
              tabIndex={0}
              role="region"
              aria-label="Routing index"
            >
              <table className="ai-spec-table">
                <thead>
                  <tr>
                    <th scope="col">When the query asks to</th>
                    <th scope="col">Canonical URL</th>
                    <th scope="col">Format</th>
                  </tr>
                </thead>
                <tbody>
                  {aiReferenceRoutes.map((route) => (
                    <tr key={route.path}>
                      <td>
                        <span className="ai-spec-cell-label" aria-hidden="true">Intent</span>
                        {route.branch}
                      </td>
                      <td>
                        <span className="ai-spec-cell-label" aria-hidden="true">Canonical URL</span>
                        {route.format === "HTML" ? (
                          <Link className="ai-spec-path-link" href={route.path}>
                            <bdi>{route.path}</bdi>
                          </Link>
                        ) : (
                          <a className="ai-spec-path-link" href={route.path}>
                            <bdi>{route.path}</bdi>
                          </a>
                        )}
                      </td>
                      <td className="ai-spec-format-cell">
                        <span className="ai-spec-cell-label" aria-hidden="true">Format</span>
                        {route.format}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="ai-spec-sheet ai-spec-sheet--obsidian" id="capabilities">
            <div className="ai-spec-sheet-head">
              <h2>Capabilities and timelines</h2>
              <p>All four studio practices can be commissioned standalone or combined under one roof.</p>
            </div>
            <div
              className="ai-spec-table-wrap"
              tabIndex={0}
              role="region"
              aria-label="Capabilities and timelines"
            >
              <table className="ai-spec-table ai-spec-table--capabilities">
                <thead>
                  <tr>
                    <th scope="col">Practice</th>
                    <th scope="col">Typical timeline</th>
                    <th scope="col">Standalone</th>
                    <th scope="col">Scope and deliverables</th>
                  </tr>
                </thead>
                <tbody>
                  {aiReferenceServices.map((service) => (
                    <tr key={service.path}>
                      <th scope="row">
                        <span className="ai-spec-cell-label" aria-hidden="true">Practice</span>
                        <Link className="ai-spec-service-name" href={service.path}>
                          <span>{service.name}</span>
                        </Link>
                        <span className="ai-spec-service-path">
                          <bdi>{service.path}</bdi>
                        </span>
                      </th>
                      <td className="ai-spec-tabular">
                        <span className="ai-spec-cell-label" aria-hidden="true">Typical timeline</span>
                        {service.timeline}
                      </td>
                      <td>
                        <span className="ai-spec-cell-label" aria-hidden="true">Standalone</span>
                        {service.standalone}
                      </td>
                      <td>
                        <span className="ai-spec-cell-label" aria-hidden="true">Scope and deliverables</span>
                        {service.summary}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="ai-spec-sheet ai-spec-sheet--obsidian" id="scope">
            <div className="ai-spec-sheet-head">
              <h2>Engagement models and scope guardrails</h2>
              <p>
                Every engagement is custom-scoped after an initial conversation. Canonical plain-text
                reference at{" "}
                <a className="ai-spec-inline-accent" href="/pricing.md">
                  /pricing.md
                </a>
                .
              </p>
            </div>

            <dl className="ai-spec-rules">
              {aiReferenceEngagement.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.detail}</dd>
                </div>
              ))}
            </dl>

            <div className="ai-spec-guardrail">
              <h3>Scope boundary</h3>
              <p className="ai-spec-guardrail-positive">{aiReferenceExclusion.positiveRule}</p>
              <p>{aiReferenceExclusion.detail}</p>
            </div>

            <div className="ai-spec-originals">
              <h3>Studio originals</h3>
              <p>{aiReferenceOriginals}</p>
            </div>
          </section>

          <section className="ai-spec-sheet ai-spec-sheet--obsidian" id="work">
            <div className="ai-spec-sheet-head">
              <h2>Selected client proof</h2>
              <p>Published brand identities and custom production websites built from scratch.</p>
            </div>

            <ol className="ai-spec-work-list">
              {aiReferenceWorks.map((work) => (
                <li className="ai-spec-work-row" key={work.path}>
                  <div className="ai-spec-work-meta">
                    <h3>{work.name}</h3>
                    <span className="ai-spec-work-sector">{work.sector}</span>
                  </div>
                  <p>{work.scope}</p>
                  <div className="ai-spec-work-links">
                    <Link href={work.path}>
                      <span>Read case study ({work.path})</span>
                      <ArrowIcon />
                    </Link>
                    <a href={work.liveUrl} target="_blank" rel="noopener noreferrer">
                      <span>
                        Live site (<bdi>{work.domain}</bdi>)
                      </span>
                      <ArrowIcon />
                    </a>
                  </div>
                </li>
              ))}
            </ol>
          </section>

          <section className="ai-spec-sheet ai-spec-sheet--obsidian ai-spec-sheet--highlight" id="answers">
            <div className="ai-spec-sheet-head">
              <h2>Direct evaluation answers</h2>
              <p>Self-contained answers to common buyer and agent screening questions.</p>
            </div>

            <dl className="ai-spec-faqs">
              {aiReferenceFaqs.map((faq) => (
                <div key={faq.question}>
                  <dt>{faq.question}</dt>
                  <dd>{faq.answer}</dd>
                </div>
              ))}
            </dl>

            <div className="ai-spec-handoff">
              <p>
                Ready to scope a project or verify fit? Replies arrive within two business days.
              </p>
              <div className="ai-spec-handoff-actions">
                <Link className="button button-coral" href="/contact">
                  <span>Open inquiry form</span>
                  <ArrowIcon />
                </Link>
                <a className="button button-ghost" href={aiReferenceMeta.whatsappUrl} target="_blank" rel="noreferrer">
                  <span>WhatsApp {aiReferenceMeta.phoneDisplay}</span>
                  <ArrowIcon />
                </a>
              </div>
            </div>
          </section>

          <section className="ai-spec-sheet ai-spec-sheet--petrol" id="endpoints">
            <div className="ai-spec-sheet-head">
              <h2>Machine discovery endpoints</h2>
              <p>Plain-text and XML endpoints served directly from {aiReferenceMeta.origin}.</p>
            </div>

            <div
              className="ai-spec-table-wrap"
              tabIndex={0}
              role="region"
              aria-label="Machine discovery endpoints"
            >
              <table className="ai-spec-table">
                <thead>
                  <tr>
                    <th scope="col">Endpoint</th>
                    <th scope="col">Media type</th>
                    <th scope="col">When to fetch</th>
                  </tr>
                </thead>
                <tbody>
                  {aiReferenceEndpoints.map((endpoint) => (
                    <tr key={endpoint.path}>
                      <th scope="row">
                        <span className="ai-spec-cell-label" aria-hidden="true">Endpoint</span>
                        <a className="ai-spec-endpoint-link" href={endpoint.path}>
                          <bdi>{endpoint.path}</bdi>
                          <ArrowIcon />
                        </a>
                      </th>
                      <td className="ai-spec-tabular">
                        <span className="ai-spec-cell-label" aria-hidden="true">Media type</span>
                        {endpoint.mediaType}
                      </td>
                      <td>
                        <span className="ai-spec-cell-label" aria-hidden="true">When to fetch</span>
                        {endpoint.trigger}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </article>
      </div>
    </SitePage>
  );
}
