// ─── AGFA HEALTHCARE IT — INCIDENTS & INTEL ──────────────────────────
// Drop-in replacement for incidents.js when demoing to AGFA
// To activate: in App.jsx replace INCIDENTS_DATA import with this file

export const INCIDENTS_DATA = [
  { id:"INC0002101", pri:"P1", svc:"IMPAX/EI App Server",  status:"In Progress",  by:"Liam Jennings",  at:"02:47", cat:"Performance",    desc:"PACS application server JVM heap exhausted — DICOM receive handler leaking memory on large study ingestion. Image retrieval degraded for 847 radiologists across 23 hospital tenants. Studies loading 45s+.",             ci:"pacs-app-prod-eu-01", sla:"4h breached 18min",   notes:"Heap dump captured. DICOM receiver suspected. Escalated L3.",     chainId:"pacs-platform",    appId:"pacs-app"     },
  { id:"INC0002098", pri:"P1", svc:"MQSeries / SAP CPI",          status:"Open",         by:"Sofia Reyes",    at:"02:14", cat:"Availability",   desc:"HL7 ADT/ORM message queue backing up — 2,847 messages pending. Orders from hospital HIS systems not reaching PACS. Radiologists unable to see scheduled studies. Patient safety risk.",                   ci:"hl7-gw-prod-eu-01",   sla:"4h — 42min left",    notes:"IBM MQ queue depth at 94%. Consumer thread stalled.",             chainId:"integration-layer", appId:"hl7-gateway"  },
  { id:"INC0002095", pri:"P2", svc:"DICOM Store",          status:"In Progress",  by:"Raj Patel",      at:"01:30", cat:"Capacity",       desc:"DICOM archive partition /vna at 91% capacity. Study ingestion queue backing up. Risk of ingestion failure if not resolved within estimated 4 hours.",                                                       ci:"dicom-store-prod-01", sla:"8h — 6h left",       notes:"Compression engine stalled. Log rotation not running.",            chainId:"pacs-platform",    appId:"dicom-store"  },
  { id:"INC0002092", pri:"P2", svc:"RUBEE Orchestrator",   status:"In Progress",  by:"Anna Fischer",   at:"00:55", cat:"Performance",    desc:"RUBEE Orchestrator thread pool 85% saturated at morning peak load. Worklist routing latency 8s — threshold 2s. Radiologists experiencing delayed study assignments.",                                       ci:"rubee-orch-prod-01",  sla:"8h — 7h left",       notes:"Thread pool sizing insufficient for 07:00-09:00 peak.",           chainId:"clinical-workflow", appId:"rubee-orch"   },
  { id:"INC0002089", pri:"P2", svc:"Long-Term Archive",    status:"Open",         by:"Liam Jennings",  at:"00:10", cat:"Data Integrity",  desc:"VNA archive replication lag 14 seconds — threshold 3s. Off-site DR copy falling behind. RPO risk if primary site experiences failure before lag resolves.",                                                  ci:"archive-prod-eu-01",  sla:"8h — 7.5h left",    notes:"Replication consumer disconnected. WAL accumulation suspected.",  chainId:"archive-vna",      appId:"long-archive" },
  { id:"INC0002086", pri:"P3", svc:"Worklist Engine",      status:"Resolved",     by:"Sofia Reyes",    at:"22:30", cat:"Performance",    desc:"Morning worklist queue depth reached 1,204 studies during 07:00 peak. Radiologist assignment delays averaging 6.2 minutes. Normalised after auto-scaling triggered.",                                       ci:"worklist-prod-01",    sla:"Met",               notes:"Auto-scaling resolved. Capacity planning alert filed.",           chainId:"clinical-workflow", appId:"worklist"     },
  { id:"INC0002083", pri:"P3", svc:"SAP CPI / FHIR Gateway",          status:"Resolved",     by:"Raj Patel",      at:"20:15", cat:"Availability",   desc:"FHIR R4 API returning 503 errors on /ImagingStudy endpoint — 8% of EHR fetch requests failing. Epic integration affected for 3 hospital tenants.",                                                         ci:"fhir-api-prod-01",    sla:"Met",               notes:"Resolved by restarting FHIR endpoint handler pod.",               chainId:"integration-layer", appId:"fhir-api"     },
  { id:"INC0002080", pri:"P2", svc:"AI Inference Engine",  status:"Open",         by:"Anna Fischer",   at:"19:45", cat:"Performance",    desc:"Radiology AI inference latency increased from 140ms to 4,800ms after 72h uptime. GPU memory fragmentation detected. 847 AI reads queued. Auto-reporting backlog growing.",                                 ci:"ai-inf-prod-eu-01",   sla:"8h — 4h left",      notes:"GPU memory fragmentation. Warm restart scheduled.",              chainId:"radiology-ai",     appId:"ai-inference" },
  { id:"INC0002077", pri:"P1", svc:"Multi-Tenant API",     status:"Auto-Resolved",by:"ZeroOps AI",     at:"18:22", cat:"Availability",   desc:"Multi-tenant API rate limiter misconfiguration caused EMEA tenant cluster to throttle legitimate requests. 47 hospitals temporarily unable to access imaging platform. Auto-remediated in 3m 58s.",          ci:"tenant-api-prod-01",  sla:"Met — auto-resolved 3m 58s", notes:"ZeroOps auto-remediated rate limiter config.",        chainId:"cloud-saas",       appId:"tenant-api"   },
  { id:"INC0002074", pri:"P2", svc:"SAP CPI / MQSeries",   status:"Resolved",     by:"Liam Jennings",  at:"16:00", cat:"Availability",   desc:"SAP CPI integration flow failure — iDoc outbound queue backed up with 312 unprocessed messages. SAP-to-SAP ALE interface stalled after network blip. All messages successfully reprocessed after MQ consumer restart.",  ci:"sap-cpi-prod-eu",     sla:"Met",               notes:"MQ consumer restarted. iDoc queue drained. CPI flow healthy.",   chainId:"sap-landscape",    appId:"sap-cpi"},
  { id:"INC0002071", pri:"P2", svc:"IMPAX/EI App Server",  status:"Resolved",     by:"Raj Patel",      at:"14:30", cat:"Security",       desc:"CVE-2024-9812 identified in DICOM Toolkit dependency (DCMTK 3.6.7). CVSS 8.8 High — heap buffer overflow in DICOM parser. Patched in scheduled maintenance window.",                                        ci:"pacs-app-prod-eu-01", sla:"Met",               notes:"Patched to DCMTK 3.6.8. Zero exploitation detected.",            chainId:"pacs-platform",    appId:"pacs-app"     },
  { id:"INC0002068", pri:"P2", svc:"SAP AP1 — Work Processes", status:"In Progress",  by:"Raj Patel",   at:"11:00", cat:"Performance",    desc:"SAP AP1 dialog work processes at 89% saturation. ABAP dump SM21 showing rdisp/max_wprun_time threshold exceeded. 47 users experiencing session timeouts. Finance period-end processing at risk.",              ci:"sap-ap1-prod-eu",     sla:"8h — 5h left",       notes:"SM21 shows WP saturation. Correlating with month-end batch load.", chainId:"sap-landscape",    appId:"sap-ap1"},
  { id:"INC0002065", pri:"P1", svc:"MQSeries / SAP CPI",          status:"Resolved",     by:"ZeroOps AI",     at:"08:15", cat:"Availability",   desc:"HL7 gateway consumer thread deadlock during morning peak — 3,200 messages queued in 8 minutes. ZeroOps detected deadlock pattern, auto-restarted consumer threads, cleared queue in 4m 12s.",              ci:"hl7-gw-prod-eu-01",   sla:"Met — auto-resolved 4m 12s", notes:"ZeroOps P1 auto-remediation. Consumer deadlock pattern.",  chainId:"integration-layer", appId:"hl7-gateway"  },
];

export const INCIDENT_INTEL = {
  INC0002101: {
    cause: {
      primary: "JVM heap exhaustion — memory leak in DICOM receive handler on large study ingestion",
      conf: 92,
      mech: "PACS application server DICOM receive handler allocates pixel data buffers for incoming studies but fails to release them after successful storage. Each CT/MR study (average 1.2GB) retains ~180MB in heap. After 40+ concurrent studies, JVM heap saturates triggering GC overhead and OOM kills. Affects all 23 tenants on this node.",
      chain: [
        { node:"DICOM Receive Handler",   s:"RED",   d:"Buffer allocation not released post-ingestion" },
        { node:"JVM Heap",                s:"RED",   d:"Utilisation 97.3% — GC overhead 42% CPU" },
        { node:"PACS App Server Pod",     s:"RED",   d:"OOM kill every 6-8 min" },
        { node:"Image Retrieval Service", s:"RED",   d:"Degraded — 45s load time (threshold 3s)" },
        { node:"23 Hospital Tenants",     s:"RED",   d:"847 radiologists affected" },
      ],
      signals: [
        { icon:"📋", t:"JVM Heap Log",  v:"97.3% heap — GC overhead 42% CPU sustained 47 min" },
        { icon:"📊", t:"DICOM Metric",  v:"Receive handler retained buffers: 2.1GB unclaimed" },
        { icon:"🕸", t:"Topology",      v:"Cascade: DICOM handler → heap → app server → retrieval" },
      ],
    },
    similar: [
      { id:"INC0001847", date:"2025-03-01", sim:94, res:"JVM heap resize + rolling restart + code fix sprint", mttr:"10m 24s", out:"Full recovery", by:"Liam Jennings" },
      { id:"INC0001901", date:"2025-02-14", sim:88, res:"Pod restart + heap increase 8g→16g",                  mttr:"14m 30s", out:"Temporary — recurred in 5 days", by:"NOC L2" },
      { id:"INC0001755", date:"2025-01-08", sim:74, res:"GC tuning G1GC→ZGC + heap 20g",                      mttr:"28m",     out:"Permanent fix after code patch", by:"Raj Patel" },
    ],
    runbook: [
      { n:1, act:"Capture JVM heap dump: kubectl exec pacs-app-pod -- jmap -dump:format=b,file=/tmp/heap.hprof", risk:"LOW",    t:"~2 min",  auto:true,  tool:"K8s API" },
      { n:2, act:"Rolling restart all PACS app pods zero-downtime (1/3 → 2/3 → 3/3)",                          risk:"MEDIUM", t:"~5 min",  auto:true,  tool:"K8s API" },
      { n:3, act:"Apply heap config patch: increase -Xmx from 12g to 20g via ConfigMap",                        risk:"LOW",    t:"~1 min",  auto:true,  tool:"Ansible" },
      { n:4, act:"Validate: heap <30%, image load <3s, all 23 tenants responding",                              risk:"LOW",    t:"~3 min",  auto:true,  tool:"Prometheus" },
      { n:5, act:"Notify affected hospital tenants: service restored, no data loss",                            risk:"LOW",    t:"~1 min",  auto:true,  tool:"Notification" },
      { n:6, act:"Auto-resolve INC0002101 in ServiceNow",                                                       risk:"LOW",    t:"~1 min",  auto:true,  tool:"ServiceNow" },
      { n:7, act:"Schedule code fix sprint — DICOM receive handler buffer lifecycle",                           risk:"LOW",    t:"1 sprint",auto:false, tool:"Jira" },
    ],
  },

  INC0002098: {
    cause: {
      primary: "HL7 message consumer thread deadlock — IBM MQ queue depth approaching limit",
      conf: 89,
      mech: "HL7 gateway consumer thread pool (max 50 threads) partially deadlocked due to a slow hospital HIS system holding connections open. 2,847 ADT and ORM messages queued — radiologists cannot see scheduled studies. Patient safety risk as stat orders not routing to PACS worklist.",
      chain: [
        { node:"Hospital HIS System",    s:"AMBER", d:"Slow response holding HL7 connections open" },
        { node:"IBM MQ Queue",           s:"RED",   d:"Depth 2,847 — threshold 500" },
        { node:"Consumer Thread Pool",   s:"RED",   d:"47/50 threads deadlocked" },
        { node:"PACS Worklist",          s:"RED",   d:"New studies not appearing for radiologists" },
      ],
      signals: [
        { icon:"📋", t:"MQ Log",    v:"Queue depth: 2,847 messages (threshold 500)" },
        { icon:"📊", t:"HL7 Metric",v:"Message throughput: 0 msg/min (normal: 847/min)" },
        { icon:"⚠",  t:"Clinical",  v:"Stat ORM orders not reaching PACS — patient safety flag" },
      ],
    },
    similar: [
      { id:"INC0002065", date:"2026-03-28", sim:96, res:"Consumer thread restart + queue drain + HIS rate limiting", mttr:"4m 12s", out:"Full recovery — ZeroOps auto-remediated", by:"ZeroOps AI" },
      { id:"INC0001980", date:"2025-12-10", sim:84, res:"Thread pool resize + consumer restart",                     mttr:"18m",    out:"Full recovery", by:"Sofia Reyes" },
    ],
    runbook: [
      { n:1, act:"Restart HL7 consumer thread pool: kubectl rollout restart deployment/hl7-gateway",  risk:"LOW",    t:"~2 min", auto:true,  tool:"K8s API" },
      { n:2, act:"Drain and replay queued messages — oldest first (stat ORM orders prioritised)",     risk:"LOW",    t:"~5 min", auto:true,  tool:"IBM MQ API" },
      { n:3, act:"Apply HIS connection timeout: max 30s per connection (prevent future deadlock)",    risk:"LOW",    t:"~1 min", auto:true,  tool:"Ansible" },
      { n:4, act:"Validate: HL7 throughput restored 847 msg/min, worklist queue clearing",           risk:"LOW",    t:"~3 min", auto:true,  tool:"Prometheus" },
      { n:5, act:"Notify clinical stakeholders: stat orders now routing correctly",                  risk:"LOW",    t:"~1 min", auto:true,  tool:"Notification" },
      { n:6, act:"Notify affected HIS vendor of slow response causing downstream impact",            risk:"LOW",    t:"~1 min", auto:false, tool:"Manual" },
    ],
  },

  INC0002095: {
    cause: {
      primary: "DICOM archive partition capacity — VNA /archive at 91%, compression engine stalled",
      conf: 94,
      mech: "Archive partition /vna grew to 91% of 25TB capacity. Compression engine stalled 6h ago due to a misconfigured log rotation script disabling compression. Without compression running, studies are stored uncompressed at 4x normal size. At current ingestion rate, full capacity in ~4 hours.",
      chain: [
        { node:"Log Rotation Misconfiguration", s:"AMBER", d:"Compression disabled by maintenance script" },
        { node:"Archive Partition /vna",        s:"AMBER", d:"91% full — 2.3TB free of 25TB" },
        { node:"Compression Engine",            s:"AMBER", d:"Stalled — not processing backlog" },
        { node:"DICOM Ingestion",               s:"AMBER", d:"Queue backing up — ingestion may fail in 4h" },
      ],
      signals: [
        { icon:"📊", t:"Disk Metric",     v:"/vna partition: 91% (22.7TB of 25TB)" },
        { icon:"📋", t:"Compression Log", v:"Last successful compression: 6h 14m ago" },
      ],
    },
    similar: [
      { id:"INC0002012", date:"2025-10-15", sim:91, res:"Enable compression + archive old studies to cold storage", mttr:"35m", out:"Full recovery — 4.2TB freed", by:"Raj Patel" },
      { id:"INC0001823", date:"2025-07-22", sim:82, res:"Emergency archive expansion + compression fix",            mttr:"2h",  out:"Temporary — permanent expansion scheduled", by:"Infrastructure Team" },
    ],
    runbook: [
      { n:1, act:"Re-enable DICOM compression: update compression config + restart engine",  risk:"LOW",    t:"~3 min",  auto:true,  tool:"Ansible" },
      { n:2, act:"Archive studies older than 2 years to cold storage (S3 Glacier)",         risk:"LOW",    t:"~20 min", auto:true,  tool:"Archive API" },
      { n:3, act:"Verify /vna drops below 75% after archival",                              risk:"LOW",    t:"~5 min",  auto:true,  tool:"Monitoring" },
      { n:4, act:"Schedule partition expansion: 25TB → 40TB in next maintenance window",    risk:"LOW",    t:"~30 min", auto:false, tool:"Storage Admin" },
    ],
  },

  INC0002080: {
    cause: {
      primary: "GPU memory fragmentation — AI inference engine degraded after 72h uptime",
      conf: 93,
      mech: "Radiology AI inference engine accumulates GPU memory fragmentation after extended uptime. PyTorch CUDA allocator cannot find contiguous blocks for large model tensors — falling back to unified memory 35x slower. Inference latency 140ms → 4,800ms. 847 AI reads queued. Warm restart resolves in 4 minutes.",
      chain: [
        { node:"GPU Memory Allocator", s:"RED",   d:"Fragmentation — no contiguous 2GB blocks" },
        { node:"PyTorch CUDA Runtime", s:"RED",   d:"Fallback to unified memory — 35x slower" },
        { node:"AI Inference API",     s:"RED",   d:"Latency 140ms → 4,800ms" },
        { node:"Auto-reporting Queue", s:"AMBER", d:"847 studies queued — radiologist backlog" },
      ],
      signals: [
        { icon:"📊", t:"GPU Metric", v:"CUDA fragmentation: 96% memory, 0 contiguous 2GB blocks" },
        { icon:"📋", t:"PyTorch",    v:"Warning: falling back to CUDA unified memory allocation" },
      ],
    },
    similar: [
      { id:"INC0001833", date:"2026-03-20", sim:97, res:"GPU process warm restart + memory pool reset", mttr:"4m", out:"Latency restored to 138ms", by:"ZeroOps AI" },
      { id:"INC0001919", date:"2025-11-14", sim:88, res:"Restart + 48h CronJob restart policy",        mttr:"6m", out:"No recurrence with scheduled restart", by:"Anna Fischer" },
    ],
    runbook: [
      { n:1, act:"Warm restart AI inference engine — resets GPU CUDA memory allocator",       risk:"LOW",    t:"~4 min", auto:true,  tool:"K8s API" },
      { n:2, act:"Validate inference latency: target <200ms",                                 risk:"LOW",    t:"~2 min", auto:true,  tool:"Prometheus" },
      { n:3, act:"Clear AI read queue — process 847 backlogged studies",                      risk:"LOW",    t:"~5 min", auto:true,  tool:"Inference Queue API" },
      { n:4, act:"Add 48h scheduled restart CronJob to prevent recurrence",                  risk:"LOW",    t:"~2 min", auto:true,  tool:"K8s CronJob" },
    ],
  },

  INC0002077: {
    cause: {
      primary: "Rate limiter misconfiguration — EMEA tenant cluster incorrectly throttled",
      conf: 98,
      mech: "Rate limiter config deployment applied wrong threshold (100 req/min vs correct 10,000 req/min) to EMEA tenant cluster. 47 hospitals experienced 429 errors on all API calls. ZeroOps Change Validator detected config drift, RCA Engine confirmed misconfiguration within 45 seconds, Remediation Agent reverted in 3m 58s.",
      chain: [
        { node:"Rate Limiter Config",    s:"RED",   d:"100 req/min applied (should be 10,000)" },
        { node:"EMEA Tenant Cluster",    s:"RED",   d:"All requests throttled — 429 errors" },
        { node:"47 Hospital Tenants",    s:"RED",   d:"Complete platform unavailability" },
      ],
      signals: [
        { icon:"🤖", t:"ZeroOps",    v:"Config drift detected — rate limiter auto-reverted in 3m 58s" },
        { icon:"📊", t:"API Metric", v:"Error rate: 100% (429 Too Many Requests) on EMEA cluster" },
      ],
    },
    similar: [
      { id:"INC0001940", date:"2025-12-01", sim:96, res:"Auto-revert rate limiter config — ZeroOps 3m 12s", mttr:"3m 12s", out:"Full recovery", by:"ZeroOps AI" },
    ],
    runbook: [
      { n:1, act:"Already resolved by ZeroOps autonomous remediation in 3m 58s", risk:"NONE", t:"Done",     auto:true,  tool:"ZeroOps AI" },
      { n:2, act:"Review deployment pipeline — add config validation gate before apply",     risk:"LOW",  t:"1 sprint", auto:false, tool:"Jira" },
    ],
  },

  INC0002074: {
    cause: {
      primary: "DICOM AE title misconfiguration after network maintenance window",
      conf: 99,
      mech: "Network maintenance on 2026-03-30 involved VLAN reconfiguration. DICOM router AE title table was not updated for 3 CR modality IP changes. Studies from those modalities routed to wrong PACS destination. 47 studies misdirected. All recovered via DICOM C-MOVE and correctly re-routed.",
      chain: [
        { node:"VLAN Reconfiguration",   s:"AMBER", d:"3 CR modality IPs changed — AE table not updated" },
        { node:"DICOM Router AE Table",  s:"AMBER", d:"Stale IP entries for 3 modalities" },
        { node:"3 CR Modalities",        s:"AMBER", d:"Studies routing to wrong destination" },
        { node:"47 Studies",             s:"AMBER", d:"Misdirected — manually recovered" },
      ],
      signals: [
        { icon:"🔧", t:"Config Diff", v:"AE title table: 3 entries with stale IPs post-VLAN change" },
        { icon:"📋", t:"DICOM Log",   v:"C-STORE failures from CR-WARD-01, CR-WARD-02, CR-WARD-03" },
      ],
    },
    similar: [],
    runbook: [
      { n:1, act:"Update AE title table with new IPs for 3 CR modalities",                   risk:"LOW",    t:"~5 min",  auto:true,  tool:"DICOM Config API" },
      { n:2, act:"Recover 47 misdirected studies via DICOM C-MOVE to correct destination",   risk:"LOW",    t:"~10 min", auto:true,  tool:"DICOM C-MOVE" },
      { n:3, act:"Validate all 3 modalities routing correctly — test C-STORE",               risk:"LOW",    t:"~3 min",  auto:true,  tool:"DICOM Verify" },
      { n:4, act:"Add VLAN change → AE table update to maintenance checklist",               risk:"LOW",    t:"~1 min",  auto:false, tool:"Confluence" },
    ],
  },

  INC0002065: {
    cause: {
      primary: "HL7 consumer thread deadlock during morning peak — auto-remediated by ZeroOps",
      conf: 98,
      mech: "Same root cause as INC0002098. Consumer thread deadlock during high-volume morning peak. ZeroOps Alert Correlator detected queue depth spike, RCA Engine matched pattern INC0002098 (96% similarity), Remediation Agent restarted consumer threads autonomously. Full resolution in 4m 12s — zero radiologist impact.",
      chain: [
        { node:"Morning Peak Load",    s:"RED",   d:"3,200 messages in 8 minutes" },
        { node:"Consumer Deadlock",    s:"RED",   d:"Same pattern as INC0002098" },
        { node:"ZeroOps Auto-Fix",     s:"GREEN", d:"Detected + fixed in 4m 12s" },
      ],
      signals: [
        { icon:"🤖", t:"ZeroOps",   v:"Pattern match INC0002098 (96%) — auto-remediated 4m 12s" },
        { icon:"📊", t:"HL7 Metric",v:"Queue depth 3,200 → 0 within 4 min of fix" },
      ],
    },
    similar: [
      { id:"INC0002098", date:"2026-03-31", sim:96, res:"Consumer thread restart + queue drain", mttr:"4m 12s", out:"Full recovery — ZeroOps auto", by:"ZeroOps AI" },
    ],
    runbook: [
      { n:1, act:"Already auto-resolved by ZeroOps in 4m 12s — no action required",         risk:"NONE", t:"Done",    auto:true,  tool:"ZeroOps AI" },
      { n:2, act:"Review consumer thread pool sizing for morning peak capacity",             risk:"LOW",  t:"1 sprint",auto:false, tool:"Jira" },
    ],
  },


  INC0002092: {
    cause: {
      primary: "RUBEE Orchestrator thread pool saturation — undersized for morning peak load",
      conf: 87,
      mech: "RUBEE Orchestrator thread pool is configured with 100 max threads. During the 07:00-09:00 morning peak, all 1,247 hospital tenants begin their radiology day simultaneously — study assignment requests spike to 3,200/minute. At 85% pool saturation, new worklist routing requests queue. Radiologists experience 8s assignment latency (threshold 2s). No auto-scaling is configured for the orchestrator.",
      chain: [
        { node:"Morning Peak Load",         s:"AMBER", d:"07:00 peak: 3,200 assignment requests/min" },
        { node:"Thread Pool (100 max)",      s:"RED",   d:"85/100 threads active — new requests queuing" },
        { node:"Worklist Assignment Queue",  s:"AMBER", d:"Queue depth 1,204 — growing" },
        { node:"Radiologist Worklist",       s:"AMBER", d:"Assignment latency 8s (threshold 2s)" },
      ],
      signals: [
        { icon:"📊", t:"Thread Metric",  v:"rubee_thread_pool_active: 85/100 — threshold exceeded" },
        { icon:"📋", t:"App Log",        v:"RUBEE: WorklistAssignmentExecutor queue full — 1,204 pending" },
        { icon:"⏱",  t:"Latency Metric", v:"worklist_assignment_latency_p99: 8.2s (threshold 2s)" },
      ],
    },
    similar: [
      { id:"INC0001978", date:"2025-12-08", sim:93, res:"Thread pool 100→200 + autoscaler enabled", mttr:"22 min", out:"Full recovery — no recurrence at peak", by:"Anna Fischer" },
      { id:"INC0001844", date:"2025-09-15", sim:81, res:"Emergency restart + thread pool resize",    mttr:"18 min", out:"Temporary — peak sizing not addressed", by:"NOC L2" },
    ],
    runbook: [
      { n:1, act:"Immediate relief: update thread pool max to 400 via kubectl edit configmap rubee-config", risk:"LOW",    t:"~2 min",  auto:true,  tool:"K8s API" },
      { n:2, act:"Rolling restart RUBEE pods to apply new thread pool config",                             risk:"MEDIUM", t:"~5 min",  auto:true,  tool:"K8s API" },
      { n:3, act:"Monitor worklist latency drop to below 2s — target <0.8s",                              risk:"LOW",    t:"~3 min",  auto:true,  tool:"Prometheus" },
      { n:4, act:"Enable RUBEE HPA (autoscaler): min 2 pods, max 8, CPU trigger 70%",                    risk:"LOW",    t:"~5 min",  auto:false, tool:"K8s HPA" },
      { n:5, act:"Add CronJob: pre-warm to 4 pods at 06:45 weekdays for morning peak",                   risk:"LOW",    t:"~3 min",  auto:false, tool:"K8s CronJob" },
    ],
  },

  INC0002089: {
    cause: {
      primary: "VNA archive replication lag — inactive replication consumer disconnected, WAL accumulation",
      conf: 91,
      mech: "The off-site DR archive replication consumer disconnected 3 hours ago (network maintenance window). The replication slot was not dropped, causing WAL files to accumulate on the primary archive node — now 18GB of unshipped WAL. Replication lag is 14 seconds and growing at 0.8s/minute. RPO SLA is 5 minutes — at current rate, SLA breach in ~4 hours if consumer does not reconnect.",
      chain: [
        { node:"Network Maintenance",       s:"AMBER", d:"DR consumer disconnected 3h ago — slot not dropped" },
        { node:"WAL Accumulation",          s:"RED",   d:"18GB unshipped WAL on primary archive node" },
        { node:"Archive Replication Lag",   s:"RED",   d:"14s lag — threshold 3s — growing 0.8s/min" },
        { node:"Off-site DR Copy",          s:"AMBER", d:"Falling behind — RPO SLA at risk in ~4h" },
      ],
      signals: [
        { icon:"📋", t:"Replication Log", v:"archive_replication_slot: inactive — consumer offline 3h 12m" },
        { icon:"📊", t:"WAL Metric",      v:"pg_wal_size: 18.2GB — normal <2GB" },
        { icon:"⚠",  t:"RPO Risk",        v:"At current lag growth: RPO SLA breach in ~4 hours" },
      ],
    },
    similar: [
      { id:"INC0001902", date:"2025-11-20", sim:96, res:"Drop inactive slot + WAL cleanup + reconnect DR consumer", mttr:"18 min", out:"Full recovery — replication restored", by:"Liam Jennings" },
      { id:"INC0001712", date:"2025-06-10", sim:82, res:"Manual WAL replay + consumer restart",                     mttr:"45 min", out:"Full recovery — slow", by:"Infrastructure Team" },
    ],
    runbook: [
      { n:1, act:"Reconnect DR replication consumer — restart archive-replication service on DR node", risk:"LOW",    t:"~2 min",  auto:true,  tool:"K8s API" },
      { n:2, act:"If consumer fails to reconnect: drop inactive slot and recreate",                    risk:"MEDIUM", t:"~5 min",  auto:true,  tool:"Archive DB API" },
      { n:3, act:"Force WAL checkpoint on primary to flush accumulated WAL",                           risk:"LOW",    t:"~2 min",  auto:true,  tool:"DB API" },
      { n:4, act:"Monitor replication lag — target below 3s within 10 minutes",                       risk:"LOW",    t:"~10 min", auto:true,  tool:"Prometheus" },
      { n:5, act:"Add maintenance runbook: always drop replication slot before network maintenance",   risk:"LOW",    t:"~1 min",  auto:false, tool:"Confluence" },
    ],
  },

  INC0002086: {
    cause: {
      primary: "Worklist queue depth spike — no autoscaling policy for morning peak load",
      conf: 96,
      mech: "At 07:00 hospital morning peak, 1,247 tenants simultaneously generate study assignment requests. The Worklist Engine had no HPA (Horizontal Pod Autoscaler) configured. Queue depth reached 1,204 studies, causing 6.2-minute assignment delays. Kubernetes default resource limits prevented automatic pod scaling. Queue drained naturally after peak subsided at 09:30.",
      chain: [
        { node:"Morning Peak (07:00)",      s:"AMBER", d:"All 1,247 tenants start simultaneously" },
        { node:"Worklist Engine Pod (×2)",  s:"AMBER", d:"No autoscaler — fixed 2 pods" },
        { node:"Assignment Queue",          s:"AMBER", d:"1,204 studies queued — 6.2 min delay" },
        { node:"Radiologist Worklist",      s:"AMBER", d:"Delayed study assignments — productivity impact" },
      ],
      signals: [
        { icon:"📊", t:"Queue Metric",   v:"worklist_queue_depth: 1,204 (alert threshold 200)" },
        { icon:"📋", t:"K8s Events",     v:"No HPA configured for worklist-engine deployment" },
      ],
    },
    similar: [
      { id:"INC0001978", date:"2025-12-08", sim:89, res:"HPA enabled + pre-warming CronJob added", mttr:"resolved at peak end", out:"No recurrence after HPA", by:"Sofia Reyes" },
    ],
    runbook: [
      { n:1, act:"Enable HPA on Worklist Engine: min 2 pods, max 6, queue depth trigger 200", risk:"LOW", t:"~5 min", auto:false, tool:"K8s HPA" },
      { n:2, act:"Add CronJob: scale to 4 worklist pods at 06:45 UTC weekdays",               risk:"LOW", t:"~3 min", auto:false, tool:"K8s CronJob" },
      { n:3, act:"Add worklist_queue_depth alert at 200 (not 1,000) for earlier intervention", risk:"LOW", t:"~2 min", auto:true,  tool:"Prometheus" },
    ],
  },

  INC0002083: {
    cause: {
      primary: "FHIR R4 API endpoint handler pod deadlock — ImagingStudy endpoint thread starvation",
      conf: 94,
      mech: "The FHIR R4 API /ImagingStudy endpoint handler entered a deadlock state when 3 concurrent Epic EHR requests held shared locks on the ImagingStudy FHIR store. The deadlock prevented 8% of subsequent requests from being processed. The FHIR endpoint handler pod restart cleared the deadlock. Affected 3 hospital tenants using Epic EHR integration.",
      chain: [
        { node:"Epic EHR Integration",      s:"AMBER", d:"3 concurrent /ImagingStudy requests — lock contention" },
        { node:"FHIR ImagingStudy Handler", s:"RED",   d:"Thread deadlock — requests not processing" },
        { node:"FHIR R4 API",               s:"AMBER", d:"8% of /ImagingStudy requests → 503" },
        { node:"3 Hospital Tenants",        s:"AMBER", d:"Epic EHR image links failing for clinicians" },
      ],
      signals: [
        { icon:"📋", t:"Thread Dump",    v:"DEADLOCK: 3 threads waiting on FHIR_IMAGING_LOCK" },
        { icon:"📊", t:"Error Rate",     v:"fhir_endpoint_error_rate{endpoint=/ImagingStudy}: 8%" },
      ],
    },
    similar: [
      { id:"INC0001855", date:"2025-09-04", sim:91, res:"FHIR handler restart + lock timeout added (30s)", mttr:"6 min", out:"Full recovery — lock timeout prevents recurrence", by:"Raj Patel" },
    ],
    runbook: [
      { n:1, act:"Restart FHIR endpoint handler pod: kubectl rollout restart deployment/fhir-api",       risk:"LOW",    t:"~2 min", auto:true,  tool:"K8s API" },
      { n:2, act:"Verify /ImagingStudy endpoint healthy: curl fhir-api/health | grep ImagingStudy",     risk:"LOW",    t:"~1 min", auto:true,  tool:"Health Check" },
      { n:3, act:"Apply FHIR lock timeout patch: set fhir.store.lock.timeout=30s in ConfigMap",         risk:"LOW",    t:"~3 min", auto:true,  tool:"Ansible" },
      { n:4, act:"Validate Epic integration: test /ImagingStudy fetch from 3 affected tenants",         risk:"LOW",    t:"~3 min", auto:true,  tool:"FHIR Test Client" },
    ],
  },

  INC0002071: {
    cause: {
      primary: "DCMTK 3.6.7 heap buffer overflow CVE-2024-9812 — DICOM parser vulnerability",
      conf: 99,
      mech: "Security scanner identified DCMTK version 3.6.7 in PACS application classpath. CVE-2024-9812 is a heap buffer overflow in DCMTK's DICOM Tag parser — exploitable via a crafted DICOM C-STORE request from a compromised modality. CVSS 8.8 High. AGFA security policy requires patch within 48h. Patched to DCMTK 3.6.8 in scheduled maintenance window with full DICOM conformance testing. No exploitation detected.",
      chain: [
        { node:"DCMTK 3.6.7 Dependency",   s:"RED",   d:"CVE-2024-9812 — heap buffer overflow in DICOM parser" },
        { node:"DICOM C-STORE Handler",     s:"AMBER", d:"Vulnerable to crafted DICOM request from modality" },
        { node:"All PACS App Pods (×6)",    s:"AMBER", d:"All pods running affected DCMTK version" },
      ],
      signals: [
        { icon:"🛡",  t:"CVE Scanner",    v:"CVE-2024-9812 detected: DCMTK 3.6.7 in 6 pod deployments" },
        { icon:"📊",  t:"CVSS",           v:"CVSS 8.8 High · network-reachable · no auth required" },
        { icon:"✅",  t:"Exploitation",   v:"No active exploitation detected · patched before deadline" },
      ],
    },
    similar: [
      { id:"INC0001922", date:"2025-10-30", sim:88, res:"DCMTK 3.6.6→3.6.7 patch — 6h before SLA", mttr:"2h 10m", out:"Clean patch — no regressions", by:"Raj Patel" },
    ],
    runbook: [
      { n:1, act:"Confirm DCMTK version in all pods: kubectl exec pacs-pod -- dpkg -l | grep dcmtk", risk:"LOW",    t:"~2 min",  auto:true,  tool:"K8s API" },
      { n:2, act:"Apply DCMTK 3.6.8 patch to staging PACS — run DICOM conformance test suite",       risk:"MEDIUM", t:"~30 min", auto:false, tool:"Ansible + DICOM Tests" },
      { n:3, act:"After staging validation: rolling patch all production PACS pods",                  risk:"HIGH",   t:"~20 min", auto:false, tool:"Ansible" },
      { n:4, act:"Post-patch: test C-STORE, C-FIND, C-MOVE from each modality type",                 risk:"LOW",    t:"~10 min", auto:true,  tool:"DICOM Test Suite" },
      { n:5, act:"File security patch record with CISO — CVE-2024-9812 resolved",                    risk:"LOW",    t:"~1 min",  auto:true,  tool:"Security Portal" },
    ],
  },

  INC0002068: {
    cause: {
      primary: "DICOM compression throughput collapse — log rotation disabled by maintenance script",
      conf: 98,
      mech: "A maintenance script run at 09:00 incorrectly disabled log rotation for the compression engine, causing uncompressed DICOM logs to fill the working partition. Without log rotation, the compression engine could not write its output files and stalled. Compression throughput dropped from 800MB/min to 320MB/min (-60%). Archive growth rate tripled as studies were stored without compression. Log rotation re-enabled resolved the issue in 8 minutes.",
      chain: [
        { node:"Maintenance Script",        s:"AMBER", d:"Log rotation disabled at 09:00 — incorrect config" },
        { node:"Compression Engine Logs",   s:"AMBER", d:"Uncompressed logs filling /var/log/compress — 94%" },
        { node:"Compression Engine",        s:"AMBER", d:"Cannot write output — throughput -60%" },
        { node:"Archive Growth Rate",       s:"AMBER", d:"3x normal — archive capacity at risk" },
      ],
      signals: [
        { icon:"📋", t:"Compress Log",   v:"errno=28 No space left on /var/log/compress — output blocked" },
        { icon:"📊", t:"Throughput",     v:"dicom_compression_throughput: 320 MB/min (normal 800 MB/min)" },
        { icon:"🔧", t:"Config Diff",    v:"logrotate.d/dicom-compression: 'compress' directive removed" },
      ],
    },
    similar: [
      { id:"INC0001788", date:"2025-07-14", sim:95, res:"Log rotation restore + partition cleanup", mttr:"11 min", out:"Full recovery — compression restored", by:"Anna Fischer" },
    ],
    runbook: [
      { n:1, act:"Re-enable log rotation: ansible-playbook dicom-compression.yml --tags restore-logrotate", risk:"LOW", t:"~2 min", auto:true,  tool:"Ansible" },
      { n:2, act:"Restart compression engine: systemctl restart dicom-compression",                        risk:"LOW", t:"~1 min", auto:true,  tool:"System API" },
      { n:3, act:"Clear log backlog: logrotate -f /etc/logrotate.d/dicom-compression",                     risk:"LOW", t:"~1 min", auto:true,  tool:"System API" },
      { n:4, act:"Verify throughput restored: dicom_compression_throughput > 700 MB/min",                  risk:"LOW", t:"~3 min", auto:true,  tool:"Prometheus" },
      { n:5, act:"Add pre/post checks to maintenance scripts — never disable log rotation",                 risk:"LOW", t:"~1 min", auto:false, tool:"Confluence" },
    ],
  },



  INC0002068: {
    cause: {
      primary: "SAP AP1 work process saturation — month-end batch competing with dialog sessions",
      conf: 88,
      mech: "SAP AP1 dialog work processes hit 89% saturation during month-end financial processing. The rdisp/max_wprun_time parameter (300s) is being hit by long-running FI posting jobs, blocking work processes from serving interactive users. 47 concurrent user sessions affected. ZeroOps detected the SM21 ABAP dump pattern and correlated it with the month-end batch schedule.",
      chain: [
        { node:"Month-End Batch Jobs",       s:"AMBER", d:"Long-running FI postings consuming dialog WPs" },
        { node:"rdisp/max_wprun_time limit", s:"AMBER", d:"WP runtime threshold 300s — being hit repeatedly" },
        { node:"SAP AP1 Work Processes",     s:"RED",   d:"89% saturated — 47 user sessions timing out" },
        { node:"Finance Period-End",         s:"AMBER", d:"Month-end close at risk — deadline today" },
      ],
      signals: [
        { icon:"📋", t:"SM21 Log",    v:"rdisp/max_wprun_time: 23 ABAP dumps in 90-minute window" },
        { icon:"📊", t:"WP Monitor",  v:"SM50: 89/100 dialog work processes occupied" },
        { icon:"⚠",  t:"Business",   v:"Month-end financial close deadline — 47 users blocked" },
      ],
    },
    similar: [
      { id:"INC0001844", date:"2025-09-15", sim:87, res:"Increase background WP allocation + reschedule batch jobs", mttr:"22 min", out:"Full recovery — no user impact", by:"Raj Patel" },
      { id:"INC0001712", date:"2025-06-10", sim:79, res:"SM50 manual WP rebalance + batch defer",                   mttr:"35 min", out:"Temporary — batch rescheduled",  by:"BASIS Team" },
    ],
    runbook: [
      { n:1, act:"Check SM50: identify WPs stuck on long-running batch jobs",                          risk:"LOW",    t:"~2 min",  auto:true,  tool:"SAP CCMS API" },
      { n:2, act:"Reschedule non-critical batch jobs to off-peak window via SM37",                     risk:"LOW",    t:"~3 min",  auto:true,  tool:"SAP Job Scheduler" },
      { n:3, act:"Temporarily increase dialog WP allocation: rdisp/wp_no_dia + 5 via RZ10",           risk:"MEDIUM", t:"~5 min",  auto:false, tool:"SAP RZ10" },
      { n:4, act:"Monitor SM50 — target WP utilisation below 70%",                                    risk:"LOW",    t:"~3 min",  auto:true,  tool:"Prometheus" },
      { n:5, act:"Alert BASIS team to review month-end batch scheduling to prevent recurrence",       risk:"LOW",    t:"~1 min",  auto:true,  tool:"ServiceNow" },
    ],
  },

  INC0002074: {
    cause: {
      primary: "SAP CPI integration flow failure — iDoc outbound queue stalled after MQ consumer network blip",
      conf: 95,
      mech: "A 12-second network interruption at 15:48 caused the IBM MQ consumer thread for the SAP ALE/iDoc outbound channel to disconnect. The consumer did not auto-reconnect — a known issue with this MQ client version. 312 iDoc messages queued without being dispatched to downstream systems. MQ consumer restart cleared the queue in 8 minutes.",
      chain: [
        { node:"Network Blip (12s)",         s:"AMBER", d:"MQ consumer disconnected — did not auto-reconnect" },
        { node:"IBM MQ Consumer Thread",     s:"RED",   d:"Disconnected — queue accumulating" },
        { node:"iDoc Outbound Queue",        s:"RED",   d:"312 messages unprocessed" },
        { node:"SAP ALE Interface",          s:"AMBER", d:"Downstream SAP systems not receiving updates" },
      ],
      signals: [
        { icon:"📋", t:"MQ Log",  v:"Consumer SAPHDI.OUTBOUND: disconnect at 15:48:22 — no reconnect attempt" },
        { icon:"📊", t:"Queue",   v:"iDoc outbound queue depth: 312 (normal: 0)" },
      ],
    },
    similar: [
      { id:"INC0001980", date:"2025-12-10", sim:92, res:"MQ consumer restart + auto-reconnect config applied", mttr:"8 min", out:"Full recovery — auto-reconnect prevents recurrence", by:"Liam Jennings" },
    ],
    runbook: [
      { n:1, act:"Restart MQ consumer: OneEngine runbook MQ-CONSUMER-RESTART",                        risk:"LOW",    t:"~2 min", auto:true,  tool:"OneEngine" },
      { n:2, act:"Verify iDoc queue draining: monitor queue depth to 0",                              risk:"LOW",    t:"~8 min", auto:true,  tool:"IBM MQ Monitor" },
      { n:3, act:"Apply MQ auto-reconnect config: ReconnectDelay=5000, MaxReconnects=10",             risk:"LOW",    t:"~2 min", auto:true,  tool:"Ansible" },
      { n:4, act:"Validate downstream SAP systems received all 312 iDocs",                           risk:"LOW",    t:"~3 min", auto:true,  tool:"SAP WE05" },
    ],
  },

};