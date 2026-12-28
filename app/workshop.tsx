"use client";
import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Image from "next/image";

// A regra @page é global no navegador. Ela só deve existir durante a
// impressão que a solicitou, para não alterar os demais relatórios.
function printWithTemporaryPage(printClass: string, pageRule: string, delay = 0) {
  const pageStyle = document.createElement("style");
  pageStyle.textContent = `@page{${pageRule}}`;
  document.body.appendChild(pageStyle);
  document.body.classList.add(printClass);

  let finished = false;
  const cleanup = () => {
    if (finished) return;
    finished = true;
    document.body.classList.remove(printClass);
    pageStyle.remove();
  };

  window.addEventListener("afterprint", cleanup, { once: true });
  window.setTimeout(() => window.print(), delay);
  window.setTimeout(cleanup, 2500);
}
const ITEMS = [
  "Amortecedor Dianteiro Direito",
  "Amortecedor Dianteiro Esquerdo",
  "Amortecedor Traseiro Direito",
  "Amortecedor Traseiro Esquerdo",
  "Mola Dianteira Direita",
  "Mola Dianteira Esquerda",
  "Mola Traseira Direita",
  "Mola Traseira Esquerda",
  "Kit do Amortecedor Dianteiro Direito",
  "Kit do Amortecedor Dianteiro Esquerdo",
  "Kit do Amortecedor Traseiro Direito",
  "Kit do Amortecedor Traseiro Esquerdo",
  "Coxim do Motor",
  "Coxim do Câmbio",
  "Braço Oscilante LD",
  "Braço Oscilante LE",
  "Bandeja Dianteira Direita",
  "Bandeja Dianteira Esquerda",
  "Bucha Diant. da Bandeja Dianteira",
  "Bucha Traseira da Bandeja Dianteira",
  "Suporte Barra Tensora LD (morceguinho)",
  "Suporte Barra Tensora LE (morceguinho)",
  "Bieleta Dianteira Direita",
  "Bieleta Dianteira Esquerda",
  "Bieleta Traseira Direita",
  "Bieleta Traseira Esquerda",
  "Pivô Dianteiro Direito",
  "Pivô Dianteiro Esquerdo",
  "Bucha Barra Estabilizadora",
  "Kit Barra Estabilizadora",
  "Terminal de Direção Direito",
  "Terminal de Direção Esquerdo",
  "Terminal do Tensor",
  "Axial da Direção Direito",
  "Axial da Direção Esquerdo",
  "Cubo de Roda Dianteiro Direito",
  "Cubo de Roda Dianteiro Esquerdo",
  "Cubo de Roda Traseiro Direito",
  "Cubo de Roda Traseiro Esquerdo",
  "Rolamento de Roda Dianteiro",
  "Rolamento de Roda Traseiro",
  "Bucha do Eixo",
  "Barra de Direção",
  "Caixa de Direção",
  "Fluido de Direção",
  "Junta Homocinética Interna",
  "Junta Homocinética Externa",
  "Coifa",
  "Semi-eixo",
  "Pneu",
  "Jogo Pastilha de Freio Dianteira",
  "Disco de freio",
  "Cilindro de Freio (Tras. Esq./Dir.) Mestre",
  "Jogo Sapata de Freio",
  "Jogo Pastilha de Freio Traseira",
  "Válvula de Pneus (Bico)",
];
const FRONT = [
    "Amortecedores dianteiros",
    "Coxim dos amortecedores",
    "Rolamentos do coxim",
    "Molas dianteiras",
    "Bandejas",
    "Buchas das bandejas",
    "Pivôs",
    "Terminais de direção",
    "Axiais de direção",
    "Bieletas",
    "Barra estabilizadora",
    "Buchas da barra estabilizadora",
    "Agregado/suporte motor",
    "Cubos de roda",
  ],
  REAR = [
    "Amortecedores traseiros",
    "Coxim traseiros",
    "Molas traseiras",
    "Buchas traseiras",
    "Eixo traseiro",
    "Braços oscilantes",
    "Barra estabilizadora traseira",
    "Cubo de roda traseiros",
  ],
  SAFE = [
    "Todos os parafusos reapertados",
    "Torque aplicado conforme fabricante",
    "Conferido aperto de rodas",
    "Conferido altura do veículo",
    "Conferido folgas",
    "Conferido vazamentos",
    "Conferido posição mola e coxins",
    "Conferido alinhamento",
    "Conferido balanceamento",
    "Teste de rodagem realizado",
    "Veículo sem ruídos",
  ],
  TQ = [
    "Torque de rodas",
    "Torque de bandejas",
    "Torque de amortecedores",
    "Torque de pivôs",
    "Torque de terminais",
    "Torque de agregado",
    "Torque de bieletas",
    "Torque conforme padrão técnico",
  ];

const VEHICLE_CATALOG = [
  ["Gol", "Volkswagen", "Hatch"],
  ["Polo", "Volkswagen", "Hatch"],
  ["Virtus", "Volkswagen", "Sedã"],
  ["Voyage", "Volkswagen", "Sedã"],
  ["T-Cross", "Volkswagen", "SUV"],
  ["Nivus", "Volkswagen", "SUV"],
  ["Saveiro", "Volkswagen", "Picape"],
  ["Onix", "Chevrolet", "Hatch"],
  ["Onix Plus", "Chevrolet", "Sedã"],
  ["Celta", "Chevrolet", "Hatch"],
  ["Corsa", "Chevrolet", "Hatch"],
  ["Prisma", "Chevrolet", "Sedã"],
  ["Tracker", "Chevrolet", "SUV"],
  ["S10", "Chevrolet", "Picape"],
  ["Uno", "Fiat", "Hatch"],
  ["Mobi", "Fiat", "Hatch"],
  ["Argo", "Fiat", "Hatch"],
  ["Cronos", "Fiat", "Sedã"],
  ["Pulse", "Fiat", "SUV"],
  ["Strada", "Fiat", "Picape"],
  ["Palio", "Fiat", "Hatch"],
  ["HB20", "Hyundai", "Hatch"],
  ["HB20S", "Hyundai", "Sedã"],
  ["Creta", "Hyundai", "SUV"],
  ["Ka", "Ford", "Hatch"],
  ["Fiesta", "Ford", "Hatch"],
  ["EcoSport", "Ford", "SUV"],
  ["Ranger", "Ford", "Picape"],
  ["Corolla", "Toyota", "Sedã"],
  ["Yaris", "Toyota", "Hatch"],
  ["Hilux", "Toyota", "Picape"],
  ["Compass", "Jeep", "SUV"],
  ["Renegade", "Jeep", "SUV"],
  ["Kwid", "Renault", "Hatch"],
  ["Sandero", "Renault", "Hatch"],
  ["Duster", "Renault", "SUV"],
  ["Civic", "Honda", "Sedã"],
  ["City", "Honda", "Sedã"],
  ["Fit", "Honda", "Hatch"],
] as const;
const VEHICLE_COLORS: Record<string, string> = {
  branco: "#ffffff",
  branca: "#ffffff",
  preto: "#222831",
  preta: "#222831",
  prata: "#aeb7c2",
  cinza: "#717b87",
  vermelho: "#d71920",
  vermelha: "#d71920",
  azul: "#2877c7",
  verde: "#3a9363",
  amarelo: "#eab72f",
  amarela: "#eab72f",
  bege: "#c7b693",
  marrom: "#795548",
};
const STATUS_COLOR_DEFAULTS: Record<string, string> = {
  agendado: "#2563eb",
  orcamento: "#d6a000",
  servico: "#159447",
  conferencia: "#6d28d9",
  finalizado: "#0891b2",
  faltou: "#d71920",
  revisao: "#9b5de5",
  retorno: "#f97316",
  gabaritagem: "#db2777",
  alinhamento: "#0891b2",
};
const STATUS_COLOR_LABELS: Array<[string, string]> = [
  ["agendado", "Agendado"],
  ["orcamento", "Aguardando orçamento"],
  ["servico", "Serviço aprovado"],
  ["conferencia", "Aguardando conferência"],
  ["finalizado", "Atendimento finalizado"],
  ["faltou", "Cliente faltou"],
  ["revisao", "Revisão de 30 dias"],
  ["retorno", "Retorno"],
  ["gabaritagem", "Gabaritagem"],
  ["alinhamento", "Alinhamento e balanceamento"],
];
const findVehicle = (value: string) => {
  const normalized = value.trim().toLocaleLowerCase("pt-BR");
  return VEHICLE_CATALOG.find(
    ([model]) =>
      normalized === model.toLocaleLowerCase("pt-BR") ||
      normalized.startsWith(model.toLocaleLowerCase("pt-BR") + " "),
  );
};
const vehicleColorHex = (value?: string) =>
  VEHICLE_COLORS[(value || "").trim().toLocaleLowerCase("pt-BR")] ?? "#d8dde4";
const WORKSHOP_SPOTS = [
  { id: 1, label: "Posição 1", left: 47.2, top: 10.1, rotation: 90 },
  { id: 2, label: "Posição 2", left: 63.2, top: 10.1, rotation: 90 },
  { id: 3, label: "Posição 3", left: 47.2, top: 28.8, rotation: 90 },
  { id: 4, label: "Posição 4", left: 63.2, top: 28.8, rotation: 90 },
  { id: 5, label: "Posição 5", left: 47.2, top: 47.6, rotation: 90 },
  { id: 6, label: "Posição 6", left: 63.2, top: 47.6, rotation: 90 },
  { id: 7, label: "Posição 7", left: 68.8, top: 65.5, rotation: 90 },
  { id: 8, label: "Posição 8", left: 85.6, top: 65.5, rotation: 90 },
  { id: 9, label: "Posição 9", left: 68.8, top: 76.4, rotation: 90 },
  { id: 10, label: "Posição 10", left: 85.6, top: 76.4, rotation: 90 },
  { id: 11, label: "Posição 11", left: 14.7, top: 88.4, rotation: 90 },
  { id: "elevador-1", label: "Elevador 1", left: 23.2, top: 8, rotation: 45 },
  { id: "elevador-2", label: "Elevador 2", left: 23.2, top: 28.7, rotation: 45 },
  { id: "elevador-3", label: "Elevador 3", left: 23.2, top: 49.3, rotation: 45 },
  { id: "rampa-gabaritagem", label: "Rampa de gabaritagem", left: 85.3, top: 28.8, rotation: 90 },
  { id: "rampa-alinhamento", label: "Rampa de alinhamento", left: 33.5, top: 66.1, rotation: 0 },
] as const;
const SERVICES = [
  ["Alinhamento de direção 3D - Passeio", 100],
  ["Alinhamento de direção 3D - SUV", 120],
  ["Alinhamento de direção 3D - Caminhonete/Van", 150],
  ["Balanceamento - roda aro 13, 14 ou 15", 20],
  ["Balanceamento - roda aro 16, 17 ou 18", 25],
  ["Balanceamento - roda de caminhonete", 50],
  ["Montagem de pneu - aro 13, 14 ou 15", 20],
  ["Montagem de pneu - aro 16, 17 ou 18", 25],
  ["Montagem especial de pneu", 50],
  ["Rodízio - cortesia", 0],
  ["Mão de Obra Troca Amortecedores Dianteiros", 0],
  ["Mão de Obra Troca Amortecedores Traseiros", 0],
  ["Mão de Obra Dianteira", 0],
  ["Mão de Obra Traseira", 0],
  ["Alinhamento Técnico Longarinas", 0],
  ["Alinhamento Técnico Eixo Traseiro", 0],
] as [string, number][];
const SERVICE_GROUPS = [
  { title: "1. Montagem de pneus", indexes: [6, 7, 8] },
  { title: "2. Balanceamento", indexes: [3, 4, 5] },
  { title: "3. Rodízio", indexes: [9] },
  { title: "4. Alinhamento de direção 3D", indexes: [0, 1, 2] },
  {
    title: "5. Gabaritagem",
    indexes: [14, 15],
  },
  {
    title: "6. Mão de obra geral",
    indexes: [10, 11, 12, 13],
  },
];
const serviceIsCourtesy = (index: number) =>
  /cortesia/i.test(SERVICES[index]?.[0] ?? "");
const serviceIsComplimentary = (
  index: number,
  courtesy?: Record<number, boolean>,
) => serviceIsCourtesy(index) || !!courtesy?.[index];
const servicePrice = (
  index: number,
  prices?: Record<number, number>,
  courtesy?: Record<number, boolean>,
) =>
  serviceIsComplimentary(index, courtesy)
    ? 0
    : prices?.[index] ?? SERVICES[index]?.[1] ?? 0;
const isGabaritagemManualService = (service: any) =>
  service?.category === "gabaritagem" ||
  /gabarit|alinhamento técnico|longarina|eixo traseiro|solda/i.test(
    String(service?.name ?? ""),
  );
// Um orçamento iniciado pelo WhatsApp pode começar como uma prévia genérica.
// Ao ser aprovado, a agenda deve refletir os itens que foram realmente escolhidos.
const appointmentTypeFromBudget = (
  budget?: Pick<BudgetState, "parts" | "selectedServices" | "manualServices">,
): Appt["appointmentServiceType"] => {
  const parts = (budget?.parts ?? []).filter(
    (part: any) => String(part?.item ?? part?.name ?? "").trim() && Number(part?.qty ?? 1) > 0,
  );
  if (parts.length) return "pecas";

  const services = budget?.selectedServices ?? [];
  const manualServices = budget?.manualServices ?? [];
  const hasAlignment = services.some((index) => [0, 1, 2].includes(index)) ||
    manualServices.some((service: any) => /alinhamento.*(?:3\s*d|direç)/i.test(String(service?.name ?? "")));
  const hasBalance = services.some((index) => [3, 4, 5].includes(index)) ||
    manualServices.some((service: any) => /balanceamento/i.test(String(service?.name ?? "")));
  const hasMounting = services.some((index) => [6, 7, 8].includes(index)) ||
    manualServices.some((service: any) => /montagem.*pneu/i.test(String(service?.name ?? "")));
  const hasGabaritagem = services.some((index) => [14, 15].includes(index)) ||
    manualServices.some(isGabaritagemManualService);

  if (hasAlignment && hasGabaritagem) return "alinhamento_3d_gabaritagem";
  if (hasGabaritagem) return "gabaritagem";
  if (hasAlignment && hasBalance && hasMounting)
    return "alinhamento_balanceamento_montagem";
  if (hasAlignment && hasBalance) return "alinhamento_balanceamento";
  if (hasAlignment) return "alinhamento_3d";
  return "servicos";
};
// A aprovação direta usa os mesmos códigos e valores do orçamento comum.
const DIRECT_APPROVAL_GROUPS = {
  alignment: { label: "Alinhamento de direção", indexes: [0, 1, 2], qty: 1 },
  balancing: { label: "Balanceamento de rodas", indexes: [3, 4, 5], qty: 4 },
  mounting: { label: "Montagem de pneus", indexes: [6, 7, 8], qty: 4 },
} as const;
type DirectApprovalGroup = keyof typeof DIRECT_APPROVAL_GROUPS;
type DirectApprovalItem = { index: number; qty: string; price: string };
const directApprovalGroups = (type?: Appt["appointmentServiceType"]): DirectApprovalGroup[] => {
  if (type === "alinhamento_3d") return ["alignment"];
  if (type === "alinhamento_balanceamento") return ["alignment", "balancing"];
  if (type === "alinhamento_balanceamento_montagem") return ["alignment", "balancing", "mounting"];
  return [];
};
const directApprovalBudget = (
  groups: DirectApprovalGroup[],
  items: Partial<Record<DirectApprovalGroup, DirectApprovalItem>>,
): BudgetState | null => {
  if (!groups.length) return null;
  const selectedServices: number[] = [];
  const serviceQty: Record<number, number> = {}, servicePrices: Record<number, number> = {};
  for (const group of groups) {
    const item = items[group];
    if (!item || !(DIRECT_APPROVAL_GROUPS[group].indexes as readonly number[]).includes(item.index)
      || !item.qty.trim() || !item.price.trim() || !Number.isInteger(Number(item.qty))
      || Number(item.qty) <= 0 || !Number.isFinite(Number(item.price)) || Number(item.price) < 0) return null;
    selectedServices.push(item.index);
    serviceQty[item.index] = Number(item.qty);
    servicePrices[item.index] = Number(item.price);
  }
  return {
    parts: [], selectedServices, serviceQty, servicePrices, serviceCourtesy: {}, manualServices: [],
    proposalPaymentOptions: { pix: true, card: true, card10: false },
    patioNotes: "", exclusions: {}, processStatus: "Em andamento",
  };
};
const withDirectApprovedServices = (text: string, appointment: Appt) => {
  if (!appointment.approvedFromSchedule || appointment.status !== "servico" || !appointment.budget
      || text.includes("*Serviços aprovados:*")) return text;
  const budget = appointment.budget;
  const items = (budget.selectedServices || []).filter(index => SERVICES[index]).map(index =>
    `• ${budget.serviceQty[index] || 1}x ${SERVICES[index][0]}`);
  const dateLabel = appointment.date.split("-").reverse().join("/");
  const schedule = [
    dateLabel && !text.includes(dateLabel) ? `📅 Dia: *${dateLabel}*` : "",
    appointment.time && !text.includes(appointment.time) ? `🕒 Horário: *${appointment.time}*` : "",
  ].filter(Boolean);
  const base = [text.trim(), schedule.join("\n")].filter(Boolean).join("\n\n");
  return items.length ? `${base}\n\n*Serviços aprovados:*\n${items.join("\n")}` : base;
};
const encodeBudgetTransfer = (value: unknown) => {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let binary = "";
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return `MCOS1.${btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "")}`;
};
const normalizeSearch = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
const REVIEW_ITEMS = [
  "Aperto das rodas",
  "Torque das peças substituídas",
  "Folgas na suspensão",
  "Ruídos após o serviço",
  "Condição e calibragem dos pneus",
  "Geometria / alinhamento",
  "Teste de rodagem",
];
const REVIEW_TECHNICIANS = ["Saulo", "Tiago", "Divair", "Vitor"] as const;
type ReviewState = {
  previousId?: number;
  reference: string;
  checks: Record<string, "ok" | "ajustar">;
  result:
    | "Revisão concluída"
    | "Ajuste necessário"
    | "Encaminhar para nova avaliação";
  notes: string;
  reviewer: string;
  completedAt?: string;
};
type EvaluationState = {
  status: Record<number, string>;
  quoteItems: Record<number, boolean>;
  quoteExclusions?: Record<number, string>;
  custom: string[];
  notes?: Record<number, string>;
};
type GeometryEntry = {
  frontLeft: string;
  frontRight: string;
  rearLeft: string;
  rearRight: string;
  condition: string;
};
type GeometryState = Record<string, GeometryEntry>;
type InternalBudgetReview = {
  signature: string;
  totalQuantity: number;
  checkedItems: string[];
  confirmedAt: string;
  confirmedBy: string;
};
type VehicleEntryChecklist = {
  startedAt?: string;
  completedAt?: string;
  completedBy?: string;
  skipped?: boolean;
  skippedAt?: string;
  skippedBy?: string;
  photos: Record<string, { data: string; capturedAt: string }>;
  photoChecks?: Record<string, boolean>;
  protections: { steering: boolean; seat: boolean; gear: boolean };
  lights: { front: boolean; rear: boolean; turnSignal: boolean };
  wipers: "ok" | "attention" | "replace" | "";
  notes: string;
};
type BudgetState = {
  parts: any[];
  selectedServices: number[];
  serviceQty: Record<number, number>;
  servicePrices?: Record<number, number>;
  serviceCourtesy?: Record<number, boolean>;
  manualServices: any[];
  proposalPaymentOptions?: { pix: boolean; card: boolean; card2?: boolean; card3?: boolean; card4?: boolean; card5?: boolean; card10?: boolean; card10Provider?: "visa_master" | "cielo" };
  patioNotes?: string;
  exclusions?: Record<string, string>;
  processStatus: "Em andamento" | "Finalizado";
  internalReview?: InternalBudgetReview;
};
type PurchaseCheck = {
  ordered: boolean;
  received: boolean;
  note: string;
  orderedBy?: string;
  receivedBy?: string;
  updatedAt?: string;
};
type PurchaseOrderState = {
  closed: boolean;
  closedAt?: string;
  closedBy?: string;
};
type View =
  | "agenda"
  | "veiculos"
  | "laudos"
  | "atendimento"
  | "avaliacao"
  | "avaliacao_manual"
  | "orcamento"
  | "orcamento_whats"
  | "orcamento_rapido_whats"
  | "orcamentos_whats"
  | "proposta"
  | "geometria"
  | "torque"
  | "revisao"
  | "compras"
  | "orcamentos_abertos"
  | "relatorios"
  | "historico"
  | "config";
const RESTORABLE_VIEWS = new Set<View>([
  "agenda",
  "veiculos",
  "laudos",
  "compras",
  "orcamentos_abertos",
  "orcamento_whats",
  "relatorios",
  "historico",
  "config",
]);
const LAST_VIEW_STORAGE_KEY = "monocenter:last-main-view:v1";
const LAST_ACTIVE_APPOINTMENT_STORAGE_KEY = "monocenter:last-active-appointment:v1";
type GeometryReportData = {
  schemaVersion?: number;
  values: Record<string, any>;
  technician: string;
  notes: string;
  sourceName?: string;
  extraFields?: Record<string, any>;
  savedAt: string;
  savedBy?: string;
};
type StandaloneGeometryReport = {
  id: number;
  client: string;
  vehicle: string;
  plate: string;
  km: string;
  createdAt: string;
  createdBy?: string;
  updatedAt?: string;
  linkedAppointmentId?: number;
  linkedAt?: string;
  linkedBy?: string;
  report?: GeometryReportData;
};
type PreviousMaintenance = { date: string; km: string; services: string };
const normalizePreviousMaintenance = (value: unknown): PreviousMaintenance[] =>
  Array.isArray(value) ? value.filter(row => row && typeof row === "object").map(row => ({
    date: String(row.date ?? "").trim(),
    km: String(row.km ?? "").trim(),
    services: String(row.services ?? "").trim(),
  })).filter(row => row.date || row.km || row.services) : [];
type Appt = {
  id: number;
  workOrder?: string;
  date: string;
  time: string;
  serviceTimeMode?: "none" | "duration" | "date";
  serviceTimeDuration?: string;
  serviceTimeDate?: string;
  deliveryNote?: string;
  absenceEndTime?: string;
  client: string;
  phone: string;
  vehicle: string;
  vehicleBrand?: string;
  vehicleColor?: string;
  vehicleBody?: string;
  plate: string;
  km: string;
  note: string;
  internalNote?: string;
  previousMaintenance?: PreviousMaintenance[];
  // Registro livre para atendimentos que não geram avaliação nem orçamento.
  attendanceNote?: string;
  type: "cliente" | "retorno" | "garantia" | "revisao" | "bloqueio";
  appointmentServiceType?:
    | "gabaritagem"
    | "pecas"
    | "alinhamento_3d"
    | "alinhamento_3d_gabaritagem"
    | "alinhamento_balanceamento"
    | "alinhamento_balanceamento_suspensao"
    | "alinhamento_balanceamento_montagem"
    | "servicos";
  // O orçamento pode permanecer registrado sem ocupar um horário na agenda.
  hiddenFromAgenda?: boolean;
  // Cópia criada só para um agendamento que foi estornado; não deve duplicar
  // o orçamento de origem na listagem de orçamentos em aberto.
  revertedScheduleCopy?: boolean;
  partsEvaluationSkipped?: boolean;
  approvedFromSchedule?: boolean;
  reviewWithService?: boolean;
  status: "agendado" | "avaliou" | "servico" | "faltou";
  tech?: string;
  review?: ReviewState;
  evaluation?: EvaluationState;
  budget?: BudgetState;
  conference?: {
    checks: Record<string, boolean>;
    geometry?: GeometryState;
    finalizedAt?: string;
    finalizedBy?: string;
    finalization?: {
      serviceCompleted: boolean;
      vehicleReleased: boolean;
      clientOriented: boolean;
      note: string;
      technician: string;
      executor: string;
      checker: string;
    };
  };
  quoteSentAt?: string;
  quoteChannel?: "whatsapp";
  quoteMode?: "rapido" | "completo";
  quoteSentBy?: string;
  quoteFollowUpDays?: number;
  quoteFollowUpDueDate?: string;
  quoteFollowUpDecision?: "message" | "declined";
  quoteFollowUpUpdatedBy?: string;
  quoteFollowUpUpdatedAt?: string;
  quoteFollowUpPreparedBy?: string;
  quoteFollowUpPreparedAt?: string;
  confirmationReminderEnabled?: boolean;
  leaveVehicle?: boolean;
  confirmationSentAt?: string;
  confirmationSentBy?: string;
  confirmationSentForDate?: string;
  serviceScheduled?: boolean;
  serviceScheduledFor?: string;
  serviceScheduledTime?: string;
  sourceAppointmentId?: number;
  serviceAppointmentId?: number;
  scheduledBy?: string;
  createdAt?: string;
  evaluationRecordedBy?: string;
  evaluationRecordedAt?: string;
  budgetEditedBy?: string;
  budgetEditedAt?: string;
  lastEditedBy?: string;
  lastEditedAt?: string;
  startedAt?: string;
  // Registrada somente quando o veículo chega fisicamente à oficina.
  // Assim, um serviço já aprovado para outro dia não aparece como em andamento.
  vehicleEnteredAt?: string;
  inProgress?: boolean;
  workshopPosition?: number | string;
  workshopPositionUpdatedBy?: string;
  workshopPositionUpdatedAt?: string;
  statusBeforeNoShow?: Appt["status"];
  inProgressBeforeNoShow?: boolean;
  geometryReport?: GeometryReportData;
  entryChecklist?: VehicleEntryChecklist;
  noShowMarkedBy?: string;
  noShowMarkedAt?: string;
  _updatedAt?: number;
};
const iso = (d: Date) =>
    [
      d.getFullYear(),
      String(d.getMonth() + 1).padStart(2, "0"),
      String(d.getDate()).padStart(2, "0"),
    ].join("-"),
  brl = (n: number) =>
    n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
  decimalValue = (n: number) =>
    Number(n || 0).toLocaleString("pt-BR", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }),
  quantityValue = (n: number) =>
    Number.isInteger(Number(n)) ? String(Number(n)) : decimalValue(Number(n)),
  parseDecimalValue = (value: string) => {
    const normalized = value.includes(",")
      ? value.replace(/\./g, "").replace(",", ".")
      : value;
    return Number(normalized.replace(/[^0-9.-]/g, "")) || 0;
  },
  roundUp = (n: number, step: number) =>
    Math.ceil(n / Math.max(1, step)) * Math.max(1, step),
  cashSaleOf = (p: any, step = 5) =>
    p.saleOverride === undefined || p.saleOverride === null
      ? roundUp(p.cost * (1 + p.margin / 100), step)
      : p.saleOverride,
  isTirePart = (p: any) => /^pneus?\b/i.test((p.item ?? "").trim()),
  tireInstallmentSaleOf = (p: any, step = 5) =>
    Math.round(cashSaleOf(p, step) * 1.1 * 100) / 100,
  saleOf = (p: any, step = 5) =>
    isTirePart(p) && p.tirePayment === "installment"
      ? tireInstallmentSaleOf(p, step)
      : cashSaleOf(p, step),
  fmt = (s: string) =>
    new Date(s + "T12:00:00").toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
const deliveryDateToIso = (value: string) => {
  const text = String(value ?? "").trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) return text;
  const match = text.match(/^(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{4})$/);
  if (!match) return "";
  const [, day, month, year] = match;
  const iso = `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
  const date = new Date(`${iso}T12:00:00`);
  return !Number.isNaN(date.getTime()) && date.getDate() === Number(day) && date.getMonth() + 1 === Number(month)
    ? iso
    : "";
};
const titleCase = (value: string) =>
  value
    .toLocaleLowerCase("pt-BR")
    .replace(
      /(^|[\s/()\-])(\p{L})/gu,
      (_, separator, letter) => separator + letter.toLocaleUpperCase("pt-BR"),
    );
const quoteWaitingLabel = (appointment: Appt) => {
  const reference = appointment.evaluationRecordedAt || appointment.createdAt;
  if (!reference) return "⚠ Aguardando orçamento";

  const started = new Date(reference);
  if (Number.isNaN(started.getTime())) return "⚠ Aguardando orçamento";

  const today = new Date();
  started.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const days = Math.max(
    0,
    Math.floor((today.getTime() - started.getTime()) / 86_400_000),
  );

  if (days === 0) return "⚠ Aguardando orçamento desde hoje";
  return `⚠ Aguardando orçamento há ${days} ${days === 1 ? "dia" : "dias"}`;
};
const MONOCENTER_LOCATION_LINK = "https://goo.gl/maps/ttAvchzdAbRXT3eG9";
const withMonocenterLocation = (text: string) => {
  const base = String(text || "").trim();
  if (base.includes(MONOCENTER_LOCATION_LINK)) return base;
  return `${base}\n\n📍 Nossa localização:\n${MONOCENTER_LOCATION_LINK}`;
};
const serviceTimeMessage = (appointment: Appt) => {
  // Atendimentos criados em versões anteriores podem ter o texto/data
  // preenchido sem o seletor de modo gravado. Prioriza o conteúdo para que
  // a previsão nunca deixe de acompanhar a mensagem ao cliente.
  const duration = String(appointment.serviceTimeDuration ?? "").trim();
  if (duration) {
    return `⏳ Tempo previsto do serviço: *${duration}*`;
  }
  if (appointment.serviceTimeDate) {
    return `📅 Previsão de conclusão: *${fmt(appointment.serviceTimeDate)}*`;
  }
  return "";
};
const withServiceTime = (text: string, appointment: Appt) => {
  const forecast = serviceTimeMessage(appointment);
  const base = String(text || "").trim();
  // A mesma mensagem pode passar por mais de uma tela antes de ser copiada.
  // Evita repetir a previsão, mas garante que ela não se perca no caminho.
  return forecast && !base.includes(forecast)
    ? `${base}\n\n${forecast}`
    : base;
};
const messagePartName = (value: string) =>
  titleCase(
    value
      .replace(/\b(direito|direita|esquerdo|esquerda|ld|le)\b/giu, "")
      .replace(/\s{2,}/g, " ")
      .trim(),
  );
const groupMessageParts = (parts: any[], step: number) => {
  const grouped = new Map<
    string,
    { item: string; brand: string; qty: number; total: number }
  >();
  for (const part of parts) {
    const item = messagePartName(part.item || "Peça"),
      brand = titleCase(part.brand || ""),
      key = `${item.toLocaleLowerCase("pt-BR")}|${brand.toLocaleLowerCase("pt-BR")}`,
      current = grouped.get(key) ?? { item, brand, qty: 0, total: 0 };
    current.qty += Number(part.qty) || 0;
    current.total += (Number(part.qty) || 0) * saleOf(part, step);
    grouped.set(key, current);
  }
  return [...grouped.values()];
};
const renderMessageTemplate = (template: string, appointment: Appt) =>
  template
    .replaceAll("{cliente}", appointment.client || "Cliente")
    .replaceAll(
      "{data}",
      new Date(appointment.date + "T12:00:00").toLocaleDateString("pt-BR"),
    )
    .replaceAll("{hora}", appointment.time || "")
    .replaceAll("{veiculo}", appointment.vehicle || "não informado")
    .replaceAll("{placa}", appointment.plate || "não informada")
    .replace(/\b(?:vamos|podemos)\s+fechar\s*[?.!]?/giu, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
const conferenceStarted = (a: Appt) =>
  Object.values(a.conference?.checks ?? {}).some(Boolean) ||
  Object.values(a.conference?.geometry ?? {}).some((entry) =>
    Object.values(entry).some((value) => value.trim()),
  ) ||
  !!a.conference?.finalization?.serviceCompleted ||
  !!a.conference?.finalization?.vehicleReleased ||
  !!a.conference?.finalization?.clientOriented ||
  !!a.conference?.finalization?.note?.trim();
const appointmentServiceTypeLabel = (a: Appt) => {
  const labels: Record<string, string> = {
    gabaritagem: "Avaliação gabaritagem",
    pecas: "Avaliação Peças Suspensão",
    alinhamento_3d: "Alinhamento 3D",
    alinhamento_3d_gabaritagem: "Alinhamento 3D e avaliação gabaritagem",
    alinhamento_balanceamento: "Alinhamento e balanceamento",
    alinhamento_balanceamento_suspensao: "Alinhamento, balanceamento e suspensão",
    alinhamento_balanceamento_montagem: "Alinhamento, balanceamento e montagem",
    servicos: "Serviços gerais",
  };
  return labels[a.appointmentServiceType || ""] || "Serviço aprovado";
};
const completedAttendanceLabel = (a: Appt) => {
  if (a.type === "revisao" && !a.reviewWithService)
    return "Atendimento finalizado (Revisão 30 dias)";
  if (a.attendanceNote?.trim())
    return "Atendimento finalizado (Anotação registrada)";
  if (a.status === "servico")
    return "Atendimento finalizado (Serviço executado)";
  return "Atendimento finalizado (Avaliação)";
};
const inProgressLabel = (a: Appt) => {
  if (!a.evaluation && a.status === "agendado") return "Aguardando avaliação";
  if (a.type === "revisao") return "Revisão em andamento";
  if (a.status === "avaliou") return "Aguardando orçamento";
  if (conferenceStarted(a)) return "Em conferência";
  return "Serviço em andamento";
};

const workshopServiceLabel = (appointment: Appt) => {
  if (appointment.type === "revisao")
    return appointment.reviewWithService
      ? "Revisão 30 dias + serviço"
      : "Revisão 30 dias";
  if (appointment.type === "retorno") return "Retorno";
  if (appointment.type === "garantia") return "Garantia";
  if (appointment.status === "servico") return appointmentServiceTypeLabel(appointment);
  if (appointment.appointmentServiceType === "gabaritagem")
    return "Gabaritagem";
  if (appointment.appointmentServiceType === "alinhamento_3d_gabaritagem")
    return "Alinhamento 3D e avaliação gabaritagem";
  if (
    appointment.appointmentServiceType ===
    "alinhamento_balanceamento_montagem"
  )
    return "Alinhamento, balanceamento e montagem";
  if (
    appointment.appointmentServiceType === "alinhamento_balanceamento" ||
    appointment.appointmentServiceType === "alinhamento_balanceamento_suspensao" ||
    appointment.appointmentServiceType === "alinhamento_3d"
  )
    return "Alinhamento e balanceamento";
  if (appointment.status === "avaliou") return "Orçamento";
  return "Avaliação";
};

function VehicleTopView({
  appointment,
  compact = false,
}: {
  appointment: Appt;
  compact?: boolean;
}) {
  const catalog = findVehicle(appointment.vehicle || "");
  const brand = appointment.vehicleBrand || catalog?.[1] || "Marca não informada";
  const color = vehicleColorHex(appointment.vehicleColor);
  return (
    <div
      className={`workshop-vehicle${compact ? " compact" : ""}`}
      aria-label={`${appointment.vehicle || "Veículo"}, ${appointment.vehicleColor || "cor não informada"}`}
    >
      <div className="workshop-vehicle-art" style={{ "--vehicle-color": color } as CSSProperties}>
        <span aria-hidden="true" />
        <Image
          src="/veiculo-vista-superior.png"
          alt=""
          fill
          sizes={compact ? "90px" : "130px"}
          priority={false}
        />
      </div>
      <div className={`workshop-vehicle-label ${apptClass(appointment)}`}>
        <strong>{workshopServiceLabel(appointment)}</strong>
        <b>{appointment.plate || "Sem placa"}</b>
        <small className="workshop-vehicle-model">
          {appointment.vehicle || "Modelo não informado"} · {brand}
        </small>
      </div>
    </div>
  );
}
const isEmployeeAbsence = (a: Appt) =>
  a.type === "bloqueio" || normalizeSearch(a.client).includes("ausente");
// Um orçamento Whats só está realmente "enviado para a agenda" quando a
// cópia correspondente ainda existe e aponta de volta para ele.  Versões
// anteriores guardavam somente o número do atendimento; se o mesmo número
// fosse reaproveitado, mais de um orçamento podia parecer enviado.
const linkedAgendaAppointment = (quote: Appt, list: Appt[]) =>
  quote.serviceAppointmentId
    ? list.find(
        (appointment) =>
          appointment.id === quote.serviceAppointmentId &&
          appointment.sourceAppointmentId === quote.id &&
          appointment.quoteChannel !== "whatsapp",
      )
    : undefined;
const hasLinkedAgendaAppointment = (quote: Appt, list: Appt[]) =>
  !!linkedAgendaAppointment(quote, list);
const employeeAbsenceName = (a: Appt) => {
  const name = a.client.split(/\s+ausente\b/i)[0]?.trim();
  return name || a.client;
};
const employeeAbsenceReason = (a: Appt) => {
  if (a.note?.trim()) return a.note.trim();
  const legacyReason = a.client.match(/\bausente\b\s*(.*)$/i)?.[1]?.trim();
  return legacyReason || "";
};
const employeeAbsencePeriod = (a: Appt) =>
  a.absenceEndTime ? `${a.time}–${a.absenceEndTime}` : `${a.time} em diante`;
function apptClass(a: Appt) {
  if (isEmployeeAbsence(a)) return "block";
  if (a.status === "faltou") return "faltou";
  if (a.type === "retorno") return "retorno";
  if (a.type === "garantia") return "garantia";
  if (a.type === "revisao") return "revisao";
  if (a.serviceScheduled && !a.inProgress) return "scheduled-service";
  if (a.status === "servico" && conferenceStarted(a)) return "conference";
  if (a.status === "servico") return "servico";
  if (a.appointmentServiceType === "gabaritagem") return "gabaritagem";
  if (a.appointmentServiceType === "alinhamento_3d_gabaritagem")
    return "gabaritagem";
  if (
    a.appointmentServiceType === "alinhamento_balanceamento" ||
    a.appointmentServiceType === "alinhamento_balanceamento_suspensao" ||
    a.appointmentServiceType === "alinhamento_3d" ||
    a.appointmentServiceType === "alinhamento_balanceamento_montagem"
  )
    return "alinhamento-balanceamento";
  if (a.status === "avaliou") return "orcamento";
  if (a.serviceScheduled && a.status === "agendado")
    return "scheduled-service";
  if (a.inProgress) return "inprogress";
  return a.status;
}
const agendaStatusLabel = (a: Appt) => {
  if (isEmployeeAbsence(a)) return "AUSENTE";
  if (a.budget?.processStatus === "Finalizado")
    return completedAttendanceLabel(a).toLocaleUpperCase("pt-BR");
  if (a.status === "faltou") return "FALTOU";
  if (a.type === "retorno") return "RETORNO";
  if (a.type === "garantia") return "GARANTIA";
  if (a.type === "revisao" && !a.review)
    return a.reviewWithService ? "REVISÃO + SERVIÇO" : "REVISÃO 30 DIAS";
  if (a.approvedFromSchedule && a.status === "servico" && a.serviceScheduled && !a.inProgress)
    return "SERVIÇO APROVADO · " + appointmentServiceTypeLabel(a).toLocaleUpperCase("pt-BR");
  if (a.serviceScheduled && !a.inProgress)
    return `${appointmentServiceTypeLabel(a).toLocaleUpperCase("pt-BR")} · AGENDADO`;
  if (a.serviceScheduled && a.status === "agendado") return "SERVIÇO AGENDADO";
  if (a.serviceAppointmentId && a.serviceScheduledFor)
    return `SERVIÇO AGENDADO ${new Date(
      `${a.serviceScheduledFor}T12:00:00`,
    ).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}`;
  if (a.status === "agendado" && a.inProgress) return "AGUARDANDO AVALIAÇÃO";
  if (a.status === "avaliou" && a.quoteSentAt)
    return "ORÇAMENTO ENVIADO EM ABERTO";
  if (a.status === "avaliou") return "AGUARDANDO ORÇAMENTO";
  if (a.status === "servico" && conferenceStarted(a)) return "EM CONFERÊNCIA";
  if (a.status === "servico" && a.inProgress)
    return `${appointmentServiceTypeLabel(a).toLocaleUpperCase("pt-BR")} · EM ANDAMENTO`;
  if (a.status === "servico") return "AGUARDANDO CONFERÊNCIA";
  if (a.inProgress) return "AGUARDANDO AVALIAÇÃO";
  return a.status.toUpperCase();
};
const INITIAL: Appt[] = [];
const EMPTY_APPT: Appt = {
  id: 0,
  date: "",
  time: "",
  client: "Nenhum cliente selecionado",
  phone: "",
  vehicle: "Não informado",
  plate: "",
  km: "",
  note: "",
  internalNote: "",
  type: "cliente",
  status: "agendado",
};
let DISPLAY_APPT: Appt = EMPTY_APPT;
export default function App({ initialState, user, onLogout }: any) {
  const shared = initialState ?? {};
  const [view, setView] = useState<View>(() => {
      if (typeof window === "undefined") return "agenda";
      const savedView = localStorage.getItem(LAST_VIEW_STORAGE_KEY) as View | null;
      return savedView && RESTORABLE_VIEWS.has(savedView) ? savedView : "agenda";
    }),
    [viewRestored, setViewRestored] = useState(false),
    [reportStartMode, setReportStartMode] = useState<
      "registros" | "abertos" | "andamento"
    >("registros"),
    [costs, setCosts] = useState(false),
    [appointments, setAppointments] = useState<Appt[]>(
      shared.appointments ?? INITIAL,
    ),
    [geometryDrafts, setGeometryDrafts] = useState<StandaloneGeometryReport[]>(
      shared.geometryDrafts ?? [],
    ),
    [deletedAppointmentIds, setDeletedAppointmentIds] = useState<number[]>(
      shared.deletedAppointmentIds ?? [],
    ),
    [modal, setModal] = useState<Appt | boolean>(false),
    [evaluationEntry, setEvaluationEntry] = useState<Appt | null>(null),
    [attendancePreview, setAttendancePreview] = useState<Appt | null>(null),
    [preAttendancePrint, setPreAttendancePrint] = useState<Appt | null>(null),
    [preAttendanceShowValues, setPreAttendanceShowValues] = useState(false),
    [attendanceEvaluationPrint, setAttendanceEvaluationPrint] = useState<Appt | null>(null),
    [vehicleEntryChecklist, setVehicleEntryChecklist] = useState<Appt | null>(null),
    [activeAppointment, setActiveAppointment] = useState<Appt | null>(() => {
      if (typeof window === "undefined") return null;
      const savedId = Number(
        localStorage.getItem(LAST_ACTIVE_APPOINTMENT_STORAGE_KEY),
      );
      if (!Number.isFinite(savedId) || !savedId) return null;
      return (
        (shared.appointments ?? INITIAL).find(
          (appointment: Appt) => appointment.id === savedId,
        ) ?? null
      );
    }),
    [footerSize, setFooterSize] = useState(shared.footerSize ?? 11),
    [roundStep, setRoundStep] = useState(shared.roundStep ?? 5),
    [printPalette, setPrintPalette] = useState<"pastel" | "gray" | "mono">(
      () =>
        typeof window !== "undefined" &&
        ["pastel", "gray", "mono"].includes(
          localStorage.getItem("monocenter:print-palette") || "",
        )
          ? (localStorage.getItem("monocenter:print-palette") as "pastel" | "gray" | "mono")
          : "pastel",
    ),
    [statusColors, setStatusColors] = useState<Record<string, string>>({
      ...STATUS_COLOR_DEFAULTS,
      ...(shared.statusColors ?? {}),
    }),
    [message, setMessage] = useState(""),
    [messagePhone, setMessagePhone] = useState(""),
    [messageAppointmentId, setMessageAppointmentId] = useState<number | null>(null),
    [quoteMessageFor, setQuoteMessageFor] = useState<number | null>(null),
    [confirmationMessageFor, setConfirmationMessageFor] = useState<number | null>(null),
    [quoteForecastFor, setQuoteForecastFor] = useState<number | null>(null),
    [quoteForecastDate, setQuoteForecastDate] = useState(""),
    [serviceScheduleDate, setServiceScheduleDate] = useState(""),
    [serviceScheduleTime, setServiceScheduleTime] = useState(""),
    [status, setStatus] = useState<Record<number, string>>({}),
    [quoteItems, setQuoteItems] = useState<Record<number, boolean>>({}),
    [quoteExclusions, setQuoteExclusions] = useState<Record<number, string>>({}),
    [evaluationNotes, setEvaluationNotes] = useState<Record<number, string>>(
      {},
    ),
    [darkMode, setDarkMode] = useState(
      () =>
        typeof window !== "undefined" &&
        localStorage.getItem("monocenter-theme") === "dark",
    ),
    [checks, setChecks] = useState<Record<string, boolean>>(
      shared.checks ?? {},
    ),
    [geometry, setGeometry] = useState<GeometryState>({}),
    [finalization, setFinalization] = useState({
      serviceCompleted: false,
      vehicleReleased: false,
      clientOriented: false,
      note: "",
      technician: "",
      executor: "",
      checker: "",
    }),
    [custom, setCustom] = useState<string[]>([]),
    [evaluationSearch, setEvaluationSearch] = useState(""),
    [serviceValueDrafts, setServiceValueDrafts] = useState<
      Record<string, string>
    >({}),
    [techs, setTechs] = useState<string[]>(
      (shared.techs ?? ["Saulo", "Tiago", "Vitor"]).filter(
        (name: string) => name.trim().toLocaleLowerCase("pt-BR") !== "anna",
      ),
    ),
    [holidays, setHolidays] = useState(
      shared.holidays ?? [
        { date: "2026-09-07", name: "Independência do Brasil" },
        { date: "2026-10-12", name: "Nossa Senhora Aparecida" },
      ],
    );
  const availableTechs = techs.filter(
    (name) => name.trim().toLocaleLowerCase("pt-BR") !== "anna",
  );
  // A lista pode chegar depois do primeiro carregamento da página. Este sinal
  // garante que o atendimento salvo seja restaurado uma única vez, sem reabrir
  // um cliente antigo quando a pessoa navega manualmente pela Agenda.
  const activeRestoreAttempted = useRef(false);
  const evaluationRows = useMemo(() => {
    const search = normalizeSearch(evaluationSearch);
    return [...ITEMS, ...custom]
      .map((name, index) => ({ name, index }))
      .sort((a, b) => {
        if (!search) return a.index - b.index;
        const aName = normalizeSearch(a.name),
          bName = normalizeSearch(b.name),
          aStarts = aName.startsWith(search),
          bStarts = bName.startsWith(search),
          aIncludes = aName.includes(search),
          bIncludes = bName.includes(search);
        if (aStarts !== bStarts) return aStarts ? -1 : 1;
        if (aIncludes !== bIncludes) return aIncludes ? -1 : 1;
        return a.index - b.index;
      });
  }, [custom, evaluationSearch]);
  const [evaluator, setEvaluator] = useState(shared.evaluator ?? "Saulo"),
    [started, setStarted] = useState(shared.started ?? ""),
    [checkOpen, setCheckOpen] = useState(false),
    [partsOpen, setPartsOpen] = useState(false),
    [servicesOpen, setServicesOpen] = useState(false),
    [torqueOpen, setTorqueOpen] = useState<Record<string, boolean>>({
      front: false,
      safe: false,
      rear: false,
      tq: false,
      final: false,
    });
  useEffect(() => {
    localStorage.setItem("monocenter-theme", darkMode ? "dark" : "light");
  }, [darkMode]);
  useEffect(() => {
    localStorage.setItem("monocenter:print-palette", printPalette);
  }, [printPalette]);
  useEffect(() => setViewRestored(true), []);
  useEffect(() => {
    if (viewRestored && RESTORABLE_VIEWS.has(view))
      localStorage.setItem(LAST_VIEW_STORAGE_KEY, view);
  }, [view, viewRestored]);
  useEffect(() => {
    if (activeAppointment) {
      activeRestoreAttempted.current = true;
      DISPLAY_APPT = activeAppointment;
      localStorage.setItem(
        LAST_ACTIVE_APPOINTMENT_STORAGE_KEY,
        String(activeAppointment.id),
      );
      return;
    }
    if (activeRestoreAttempted.current || !appointments.length) return;
    activeRestoreAttempted.current = true;
    const savedId = Number(
      localStorage.getItem(LAST_ACTIVE_APPOINTMENT_STORAGE_KEY),
    );
    const restored = Number.isFinite(savedId)
      ? appointments.find((appointment) => appointment.id === savedId)
      : undefined;
    if (restored) {
      DISPLAY_APPT = restored;
      setActiveAppointment(restored);
    } else {
      localStorage.removeItem(LAST_ACTIVE_APPOINTMENT_STORAGE_KEY);
    }
  }, [activeAppointment, appointments]);
  const defaultTemplates = {
    lembrete:
      "Olá, {cliente}! Lembramos do seu agendamento na Monocenter em {data}, às {hora}. Aguardamos você!",
    agendamento:
      "Olá, {cliente}! Seu agendamento na Monocenter foi realizado! 😊\n\n📅 Dia: *{data}*\n🕒 Horário: *{hora}*\n🚗 Veículo: *{veiculo}*\n\nAguardamos você!",
    confirmacao:
      "Olá, {cliente}! Tudo bem? 😊\n\nPassando para confirmar seu agendamento na Monocenter.\n\n📅 Dia: *{data}*\n🕒 Horário: *{hora}*\n\nVocê consegue confirmar sua presença, por favor?",
    orcamento:
      "Olá, {cliente}! Segue o orçamento da Monocenter para o veículo {veiculo}, placa {placa}.",
    revisao:
      "Olá, {cliente}! Já está na hora de revisar seu veículo na Monocenter.",
  };
  const defaultParts: any[] = [];
  const [templates, setTemplates] = useState({
      ...defaultTemplates,
      ...(shared.templates ?? {}),
    }),
    [savedAt, setSavedAt] = useState("");
  const [parts, setParts] = useState(shared.parts ?? defaultParts),
    [selectedServices, setSelectedServices] = useState<number[]>(
      shared.selectedServices ?? [],
    ),
    [serviceQty, setServiceQty] = useState<Record<number, number>>(
      shared.serviceQty ?? {},
    ),
    [servicePrices, setServicePrices] = useState<Record<number, number>>(
      shared.servicePrices ?? {},
    ),
    [serviceCourtesy, setServiceCourtesy] = useState<Record<number, boolean>>(
      shared.serviceCourtesy ?? {},
    ),
    [quickQuoteServiceIndexes, setQuickQuoteServiceIndexes] = useState<number[]>(
      shared.quickQuoteServiceIndexes ?? [0, 1, 2, 3, 4, 5],
    ),
    [manualServices, setManualServices] = useState(shared.manualServices ?? []),
    [proposalPaymentOptions, setProposalPaymentOptions] = useState<{
      pix: boolean;
      card: boolean;
      card2?: boolean;
      card3?: boolean;
      card4?: boolean;
      card5?: boolean;
      card10?: boolean;
      card10Provider?: "visa_master" | "cielo";
    }>({ pix: true, card: true, card10: false, card10Provider: "visa_master", ...(shared.proposalPaymentOptions ?? {}) }),
    [patioNotes, setPatioNotes] = useState(shared.patioNotes ?? ""),
    [budgetExclusions, setBudgetExclusions] = useState<Record<string, string>>(
      shared.budgetExclusions ?? {},
    ),
    [processStatus, setProcessStatus] = useState<"Em andamento" | "Finalizado">(
      shared.processStatus ?? "Em andamento",
    ),
    [purchaseChecks, setPurchaseChecks] = useState<
      Record<string, PurchaseCheck>
    >(shared.purchaseChecks ?? {}),
    [purchaseOrderStates, setPurchaseOrderStates] = useState<
      Record<string, PurchaseOrderState>
    >(shared.purchaseOrderStates ?? {}),
    [budgetReviewOpen, setBudgetReviewOpen] = useState(false),
    [budgetReviewChecks, setBudgetReviewChecks] = useState<
      Record<number, boolean>
    >({}),
    [budgetReviewCopied, setBudgetReviewCopied] = useState(false);
  const [budgetEvaluationPickerOpen, setBudgetEvaluationPickerOpen] = useState(false);
  const [budgetEditMode, setBudgetEditMode] = useState(false);
  const [approvedPartsAdditionMode, setApprovedPartsAdditionMode] = useState(false);
  const firstSave = useRef(true),
    skipSave = useRef(false),
    syncBlockedUntil = useRef(0),
    saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null),
    confirmedState = useRef<Record<string, any> | null>(null),
    latestState = useRef<Record<string, any> | null>(null),
    pendingSave = useRef(false),
    savingRequest = useRef(false);
  const [databaseSaveStatus, setDatabaseSaveStatus] = useState<"saved" | "pending" | "error">("saved");
  const [databaseSaveError, setDatabaseSaveError] = useState("");
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      if (pendingSave.current) { event.preventDefault(); event.returnValue = ""; }
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);
  useEffect(() => {
    const state = {
      appointments,
      geometryDrafts,
      deletedAppointmentIds,
      footerSize,
      roundStep,
      statusColors,
      status,
      evaluationNotes,
      checks,
      custom,
      techs,
      holidays,
      evaluator,
      started,
      templates,
      parts,
      selectedServices,
      serviceQty,
      servicePrices,
      serviceCourtesy,
      quickQuoteServiceIndexes,
      manualServices,
      proposalPaymentOptions,
      patioNotes,
      budgetExclusions,
      processStatus,
      purchaseChecks,
      purchaseOrderStates,
    };
    latestState.current = state;
    if (firstSave.current || skipSave.current) {
      firstSave.current = false;
      skipSave.current = false;
      confirmedState.current = state;
      return;
    }
    pendingSave.current = true;
    setDatabaseSaveStatus("pending");
    let cancelled = false;
    const flush = async () => {
      if (cancelled) return;
      if (savingRequest.current) {
        saveTimer.current = setTimeout(flush, 250);
        return;
      }
      const snapshot = latestState.current;
      const baseline = confirmedState.current;
      if (!snapshot || !baseline) return;
      const same = (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b);
      const patch: Record<string, any> = {};
      for (const key of Object.keys(snapshot)) {
        if (key !== "appointments" && key !== "deletedAppointmentIds" && !same(snapshot[key], baseline[key])) patch[key] = snapshot[key];
      }
      const before = new Map<number, Appt>((baseline.appointments ?? []).map((a: Appt) => [a.id, a]));
      const changes = (snapshot.appointments as Appt[]).filter(a => !same(a, before.get(a.id)));
      if (changes.length) patch.appointments = changes;
      const deleted = (snapshot.deletedAppointmentIds as number[]).filter(id => !(baseline.deletedAppointmentIds ?? []).includes(id));
      if (deleted.length) patch.deletedAppointmentIds = deleted;
      if (!Object.keys(patch).length) {
        pendingSave.current = false;
        setDatabaseSaveStatus("saved");
        setDatabaseSaveError("");
        return;
      }
      savingRequest.current = true;
      try {
        const response = await fetch("/api/state", {
          method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ state: patch, action: "Atualizou informações do sistema", entity: view, detail: activeAppointment ? `${activeAppointment.client} · ${activeAppointment.plate || "sem placa"}` : "Dados gerais" }),
        });
        const result = await response.json().catch(() => null);
        if (!response.ok || !result?.ok) throw new Error(result?.error || `Falha na gravação (HTTP ${response.status}).`);
        const persisted = new Map<number, Appt>((result.state?.appointments ?? []).map((a: Appt) => [a.id, a]));
        if (changes.some(a => !persisted.has(a.id) || Number(persisted.get(a.id)?._updatedAt ?? 0) !== Number(a._updatedAt ?? 0))) throw new Error("Alteração concorrente detectada. Confira o registro antes de continuar.");
        confirmedState.current = snapshot;
        if (latestState.current === snapshot) {
          pendingSave.current = false;
          setDatabaseSaveStatus("saved");
          setDatabaseSaveError("");
        } else if (!cancelled) saveTimer.current = setTimeout(flush, 50);
      } catch (error) {
        pendingSave.current = true;
        setDatabaseSaveStatus("error");
        setDatabaseSaveError(error instanceof Error ? error.message : "Sem conexão com o banco.");
        if (!cancelled) saveTimer.current = setTimeout(flush, 5000);
      } finally { savingRequest.current = false; }
    };
    saveTimer.current = setTimeout(flush, 700);
    return () => { cancelled = true; if (saveTimer.current) clearTimeout(saveTimer.current); };
  }, [
    appointments,
    geometryDrafts,
    deletedAppointmentIds,
    footerSize,
    roundStep,
    statusColors,
    status,
    evaluationNotes,
    checks,
    custom,
    techs,
    holidays,
    evaluator,
    started,
    templates,
    parts,
    selectedServices,
    serviceQty,
    servicePrices,
    serviceCourtesy,
    quickQuoteServiceIndexes,
    manualServices,
    proposalPaymentOptions,
    patioNotes,
    budgetExclusions,
    processStatus,
    purchaseChecks,
    purchaseOrderStates,
  ]);
  useEffect(() => {
    let alive = true;
    const same = (a: any, b: any) => JSON.stringify(a) === JSON.stringify(b),
      sync = async () => {
        if (pendingSave.current || Date.now() < syncBlockedUntil.current) return;
        try {
          const r = await fetch("/api/state", { cache: "no-store" });
          if (r.status === 401) {
            if (!pendingSave.current) onLogout();
            return;
          }
          const d = await r.json(),
            s = d.state;
          if (!alive || !s || pendingSave.current || Date.now() < syncBlockedUntil.current) return;
          let changed = false;
          const apply = (setter: any, current: any, next: any) => {
            if (next !== undefined && !same(current, next)) {
              changed = true;
              setter(next);
            }
          };
          apply(
            setAppointments,
            appointments,
            s.appointments,
          );
          apply(setGeometryDrafts, geometryDrafts, s.geometryDrafts);
          apply(
            setDeletedAppointmentIds,
            deletedAppointmentIds,
            s.deletedAppointmentIds,
          );
          apply(setTechs, techs, s.techs);
          apply(setHolidays, holidays, s.holidays);
          apply(
            setTemplates,
            templates,
            s.templates ? { ...defaultTemplates, ...s.templates } : undefined,
          );
          apply(setStatusColors, statusColors, s.statusColors ? { ...STATUS_COLOR_DEFAULTS, ...s.statusColors } : undefined);
          apply(setQuickQuoteServiceIndexes, quickQuoteServiceIndexes, s.quickQuoteServiceIndexes);
          apply(setPurchaseChecks, purchaseChecks, s.purchaseChecks);
          apply(
            setPurchaseOrderStates,
            purchaseOrderStates,
            s.purchaseOrderStates,
          );
          if (s.footerSize !== undefined && s.footerSize !== footerSize) {
            changed = true;
            setFooterSize(s.footerSize);
          }
          if (s.roundStep !== undefined && s.roundStep !== roundStep) {
            changed = true;
            setRoundStep(s.roundStep);
          }
          if (changed) skipSave.current = true;
        } catch {}
      };
    const timer = setInterval(sync, 8000);
    window.addEventListener("focus", sync);
    return () => {
      alive = false;
      clearInterval(timer);
      window.removeEventListener("focus", sync);
    };
  }, [
    appointments,
    geometryDrafts,
    deletedAppointmentIds,
    techs,
    holidays,
    templates,
    purchaseChecks,
    purchaseOrderStates,
    footerSize,
    roundStep,
    statusColors,
    quickQuoteServiceIndexes,
    onLogout,
  ]);
  const tireParts = parts.filter(isTirePart),
    tirePaymentMode = tireParts.some(
      (part: any) => part.tirePayment === "installment",
    )
      ? "installment"
      : "cash",
    piecesCash = parts.reduce(
      (sum: number, part: any) => sum + part.qty * cashSaleOf(part, roundStep),
      0,
    ),
    piecesInstallment = parts.reduce(
      (sum: number, part: any) =>
        sum +
        part.qty *
          (isTirePart(part)
            ? tireInstallmentSaleOf(part, roundStep)
            : cashSaleOf(part, roundStep)),
      0,
    ),
    pieces = parts.reduce(
      (s: number, p: any) => s + p.qty * saleOf(p, roundStep),
      0,
    ),
    serviceTotal =
      selectedServices.reduce(
        (s: number, i: number) =>
          s + servicePrice(i, servicePrices, serviceCourtesy) * (serviceQty[i] ?? 0),
        0,
      ) + manualServices.reduce((s: number, x: any) => s + x.qty * x.value, 0),
    total = pieces + serviceTotal,
    totalCash = piecesCash + serviceTotal,
    totalInstallment = piecesInstallment + serviceTotal,
    tireTotal = tireParts.reduce(
      (sum: number, part: any) => sum + part.qty * saleOf(part, roundStep),
      0,
    ),
    pixDiscountBase = Math.max(0, total - tireTotal),
    pixTotal = pixDiscountBase * 0.95 + tireTotal,
    card10Base = tireParts.length > 0 ? totalInstallment : total,
    card10VisaMasterTotal = card10Base * 1.075,
    card10CieloTotal = card10Base * 1.08,
    card10Provider = proposalPaymentOptions.card10Provider === "cielo" ? "cielo" : "visa_master",
    card10ProviderLabel = card10Provider === "cielo" ? "Cielo" : "Visa / Master",
    card10ProviderRate = card10Provider === "cielo" ? 8 : 7.5,
    card10ProviderTotal = card10Provider === "cielo" ? card10CieloTotal : card10VisaMasterTotal,
    cardInstallments = ([2, 3, 4, 5] as const).filter((installments) => {
      const selection = proposalPaymentOptions[`card${installments}` as "card2" | "card3" | "card4" | "card5"];
      // Orçamentos anteriores tinham apenas o campo genérico "card".
      // Eles continuam exibindo todas as parcelas sem juros até serem editados.
      return typeof selection === "boolean" ? selection : proposalPaymentOptions.card;
    }),
    hasCardInstallments = cardInstallments.length > 0;
  const evaluationBudgetItems = [...ITEMS, ...custom].map((name, index) => ({
      name,
      index: index + 1,
      selected: !!quoteItems[index + 1],
      exclusion: quoteExclusions[index + 1] ?? "",
      state: status[index + 1] ?? "",
      note: evaluationNotes[index + 1] ?? "",
    })),
    evaluationIndexForPart = (part: any) => {
      const saved = Number(part.evaluationIndex);
      if (saved > 0) return saved;
      const itemName = String(part.item ?? "").trim().toLocaleUpperCase("pt-BR");
      return evaluationBudgetItems.find((item) => item.name.trim().toLocaleUpperCase("pt-BR") === itemName)?.index ?? 0;
    };
  const persistEvaluationBudgetSelection = (
    nextQuoteItems: Record<number, boolean>,
    nextQuoteExclusions: Record<number, string>,
  ) => {
    if (!activeAppointment) return;
    const now = new Date().toISOString(),
      updated: Appt = {
        ...activeAppointment,
        evaluation: {
          status,
          quoteItems: nextQuoteItems,
          quoteExclusions: nextQuoteExclusions,
          custom,
          notes: evaluationNotes,
        },
        lastEditedBy: user.displayName,
        lastEditedAt: now,
        _updatedAt: Date.now(),
      };
    DISPLAY_APPT = updated;
    setActiveAppointment(updated);
    setAppointments((list) => list.map((appointment) => appointment.id === updated.id ? updated : appointment));
  };
  // A retirada de uma peça precisa ser gravada imediatamente nas duas
  // referências de um atendimento agendado (a ficha e a cópia da agenda).
  // Assim o Pedido de compra nunca mantém uma peça que já saiu da proposta.
  const persistBudgetParts = (
    nextParts: any[],
    nextExclusions: Record<string, string> = budgetExclusions,
  ) => {
    if (!activeAppointment) return;
    const ownerId = activeAppointment.sourceAppointmentId ?? activeAppointment.id;
    const now = new Date().toISOString();
    const apply = (appointment: Appt): Appt => {
      const sameBudget =
        appointment.id === ownerId || appointment.sourceAppointmentId === ownerId;
      if (!sameBudget || !appointment.budget) return appointment;
      return {
        ...appointment,
        budget: {
          ...appointment.budget,
          parts: nextParts,
          exclusions: nextExclusions,
        },
        budgetEditedBy: user.displayName,
        budgetEditedAt: now,
        lastEditedBy: user.displayName,
        lastEditedAt: now,
        _updatedAt: Date.now(),
      };
    };
    const updated = apply(activeAppointment);
    DISPLAY_APPT = updated;
    setActiveAppointment(updated);
    setAppointments((list) => list.map(apply));
  };
  const askBudgetRemoval = (label: string) => {
    const observation = prompt(
      `Informe a observação para retirar ${label} do orçamento:`,
      "Cliente não irá fazer a troca no momento.",
    );
    if (observation === null) return null;
    if (!observation.trim()) {
      alert("Informe a observação antes de retirar o item do orçamento.");
      return null;
    }
    return observation.trim();
  };
  const removeBudgetPart = (part: any, index: number) => {
    const observation = askBudgetRemoval(part.item || "esta peça");
    if (!observation) return;
    const evaluationIndex = evaluationIndexForPart(part);
    if (evaluationIndex) {
      const nextQuoteExclusions = { ...quoteExclusions, [evaluationIndex]: observation };
      setQuoteExclusions(nextQuoteExclusions);
      persistEvaluationBudgetSelection(quoteItems, nextQuoteExclusions);
    }
    const nextExclusions = {
      ...budgetExclusions,
      [`part-${Date.now()}-${index}`]: `${part.item || "Peça"}: ${observation}`,
    };
    const nextParts = parts.filter((_, itemIndex) => itemIndex !== index);
    setBudgetExclusions(nextExclusions);
    setParts(nextParts);
    persistBudgetParts(nextParts, nextExclusions);
  };
  const removeBudgetService = (label: string, key: string, remove: () => void) => {
    const observation = askBudgetRemoval(label);
    if (!observation) return;
    setBudgetExclusions((current) => ({ ...current, [key]: `${label}: ${observation}` }));
    remove();
  };
  const reviewParts = parts
      .map((part: any, index: number) => ({ part, index }))
      .filter(
        ({ part }: any) =>
          String(part.item ?? "").trim() && Number(part.qty) > 0,
      ),
    totalPartQuantity = reviewParts.reduce(
      (sum: number, { part }: any) => sum + (Number(part.qty) || 0),
      0,
    ),
    allReviewPartsChecked = reviewParts.every(
      ({ index }: any) => !!budgetReviewChecks[index],
    ),
    reviewServices = [
      ...selectedServices.map(
        (index: number) =>
          `☐ ${quantityValue(serviceQty[index] ?? 0)}x ${SERVICES[index]?.[0] ?? "Serviço"}`,
      ),
      ...manualServices
        .filter((service: any) => service.name?.trim())
        .map(
          (service: any) =>
            `☐ ${quantityValue(Number(service.qty) || 0)}x ${service.name}`,
        ),
    ],
    budgetReviewSignature = JSON.stringify({
      parts: reviewParts.map(({ part }: any) => [
        part.item,
        part.brand,
        part.supplier,
        part.code,
        Number(part.qty) || 0,
      ]),
      services: reviewServices,
    }),
    internalReviewMessage = [
      "*CONFERÊNCIA INTERNA DO ORÇAMENTO*",
      `Cliente: ${activeAppointment?.client || "Não informado"}`,
      `Veículo: ${activeAppointment?.vehicle || "Não informado"} · Placa: ${activeAppointment?.plate || "Não informada"}`,
      "",
      "*PEÇAS*",
      ...(reviewParts.length
        ? reviewParts.map(({ part }: any) => {
            const details = [
              part.brand && `Marca: ${part.brand}`,
              part.supplier && `Fornecedor: ${part.supplier}`,
              part.code && `Código: ${part.code}`,
            ].filter(Boolean);
            return `☐ ${quantityValue(Number(part.qty) || 0)}x ${part.item}${details.length ? ` — ${details.join(" · ")}` : ""}`;
          })
        : ["Nenhuma peça incluída."]),
      `*Quantidade total: ${quantityValue(totalPartQuantity)} peça(s)*`,
      "",
      "*SERVIÇOS*",
      ...(reviewServices.length
        ? reviewServices
        : ["Nenhum serviço incluído."]),
      "",
      "Conferir os itens antes de liberar o orçamento ao cliente.",
    ].join("\n");
  const updateRequiredVehicleField = (
    field: "vehicle" | "plate" | "km",
    value: string,
  ) => {
    if (!activeAppointment) return;
    const updated: Appt = {
      ...activeAppointment,
      [field]: field === "plate" ? value.toLocaleUpperCase("pt-BR") : value,
      lastEditedBy: user.displayName,
      lastEditedAt: new Date().toISOString(),
      _updatedAt: Date.now(),
    };
    DISPLAY_APPT = updated;
    setActiveAppointment(updated);
    setAppointments((list) =>
      list.map((appointment) =>
        appointment.id === updated.id ? updated : appointment,
      ),
    );
  };
  const updateGeometryField = (
    item: string,
    field: keyof GeometryEntry,
    value: string,
  ) =>
    setGeometry((current) => {
      const previous = current[item];
      return {
        ...current,
        [item]: previous
          ? { ...previous, [field]: value }
          : {
              frontLeft: "",
              frontRight: "",
              rearLeft: "",
              rearRight: "",
              condition: "",
              [field]: value,
            },
      };
    });
  const reverseEvaluation = () => {
    if (!activeAppointment) return;
    const source = activeAppointment.sourceAppointmentId
        ? appointments.find(
            (appointment) =>
              appointment.id === activeAppointment.sourceAppointmentId,
          ) ?? activeAppointment
        : activeAppointment,
      linkedServiceId = source.serviceAppointmentId;
    if (
      !confirm(
        `ATENÇÃO: deseja estornar a avaliação de ${source.client}?\n\nA avaliação, o orçamento e uma eventual agenda de serviço vinculada serão apagados. O cliente permanecerá na agenda para uma nova avaliação.`,
      )
    )
      return;
    syncBlockedUntil.current = Date.now() + 4000;
    const now = new Date().toISOString(),
      reset: Appt = {
        ...source,
        status: "agendado",
        evaluation: undefined,
        budget: undefined,
        conference: undefined,
        quoteSentAt: undefined,
        quoteSentBy: undefined,
        serviceScheduled: false,
        serviceScheduledFor: undefined,
        serviceScheduledTime: undefined,
        sourceAppointmentId: undefined,
        serviceAppointmentId: undefined,
        startedAt: undefined,
        inProgress: true,
        evaluationRecordedBy: undefined,
        evaluationRecordedAt: undefined,
        budgetEditedBy: undefined,
        budgetEditedAt: undefined,
        lastEditedBy: user.displayName,
        lastEditedAt: now,
        _updatedAt: Date.now(),
      };
    DISPLAY_APPT = reset;
    setActiveAppointment(reset);
    if (linkedServiceId)
      setDeletedAppointmentIds((ids) => [
        ...new Set([...ids, linkedServiceId]),
      ]);
    setAppointments((list) =>
      list
        .filter(
          (appointment) =>
            !linkedServiceId || appointment.id !== linkedServiceId,
        )
        .map((appointment) =>
          appointment.id === reset.id ? reset : appointment,
        ),
    );
    setStatus({});
    setQuoteItems({});
    setQuoteExclusions({});
    setCustom([]);
    setEvaluationNotes({});
    setParts([]);
    setSelectedServices([]);
    setServiceQty({});
    setServicePrices({});
    setServiceCourtesy({});
    setManualServices([]);
    setProposalPaymentOptions({ pix: true, card: true, card10: false });
    setPatioNotes("");
    setBudgetExclusions({});
    setChecks({});
    setGeometry({});
    setStarted("");
    setProcessStatus("Em andamento");
    setSavedAt("");
    setCheckOpen(true);
    setView("avaliacao");
    scrollTo(0, 0);
    alert("Avaliação estornada. O preenchimento foi reiniciado.");
  };
  const sanitizeBudgetParts = (savedParts: any[] = []) => {
    const credentialValues = [user?.username, user?.displayName]
        .filter(Boolean)
        .map((value) => String(value).trim().toLocaleUpperCase("pt-BR")),
      cleanText = (value: unknown) => {
        const text = String(value ?? "").trim();
        return credentialValues.includes(text.toLocaleUpperCase("pt-BR"))
          ? ""
          : text;
      },
      cleanNumber = (value: unknown) => {
        const number = Number(value);
        return Number.isFinite(number) ? number : 0;
      };
    return savedParts.map((part) => ({
      ...part,
      brand: cleanText(part.brand),
      supplier: cleanText(part.supplier),
      code: cleanText(part.code),
      cost: cleanNumber(part.cost),
      margin: cleanNumber(part.margin),
      saleOverride:
        part.saleOverride === null || part.saleOverride === undefined
          ? null
          : Number.isFinite(Number(part.saleOverride))
            ? Number(part.saleOverride)
            : null,
    }));
  };
  const nav: [View, string, string][] = [
    ["agenda", "Agenda", "▦"],
    ["veiculos", "Veículos na oficina", "▣"],
    ["laudos", "Laudos de geometria", "▤"],
    ["avaliacao", "Avaliação", "✓"],
    ["avaliacao_manual", "Fazer avaliação manual", "✎"],
    ["orcamento", "Orçamento", "$"],
    ["orcamento_whats", "Orçamento Whats", "◌"],
    ["proposta", "Proposta", "▤"],
    ["torque", "Conferência", "◇"],
    ["compras", "Pedido de compra", "☑"],
    ["orcamentos_abertos", "Orçamentos em aberto", "◫"],
    ["relatorios", "Relatórios", "▥"],
    ["historico", "Histórico", "↺"],
    ["config", "Configurações", "⚙"],
  ];
  const go = (v: View) => {
      if (
        ["avaliacao", "orcamento", "proposta", "torque"].includes(v) &&
        !activeAppointment
      ) {
        setView("agenda");
        return;
      }
      if (
        v === "proposta" &&
        view === "orcamento" &&
        !budgetReviewOpen &&
        activeAppointment?.budget?.internalReview?.signature !==
          budgetReviewSignature
      ) {
        if (!reviewParts.length && !reviewServices.length) {
          alert(
            "Inclua ao menos uma peça ou serviço antes de gerar o orçamento.",
          );
          return;
        }
        setBudgetReviewChecks({});
        setBudgetReviewCopied(false);
        setBudgetReviewOpen(true);
        return;
      }
      if (v === "avaliacao") {
        setCheckOpen(false);
      }
      if (v === "orcamento") {
        setPartsOpen(false);
        setServicesOpen(false);
      }
      if (v === "torque")
        setTorqueOpen({
          front: false,
          safe: false,
          rear: false,
          tq: false,
          final: false,
        });
      setView(v);
      scrollTo(0, 0);
    },
    printStage = (kind: string) => {
      document.body.classList.add("print-" + kind, "print-palette-" + printPalette);
      window.print();
      setTimeout(() => {
        document.body.classList.remove("print-" + kind);
        document.body.classList.remove("print-palette-" + printPalette);
      }, 500);
    },
    printNoValues = (kind: string) => {
      document.body.classList.add("print-" + kind, "no-values", "print-palette-" + printPalette);
      window.print();
      setTimeout(() => {
        document.body.classList.remove("print-" + kind);
        document.body.classList.remove("no-values");
        document.body.classList.remove("print-palette-" + printPalette);
      }, 500);
    },
    printManualQuoteWorksheet = () => {
      printWithTemporaryPage("print-manual-quote", "size:A4 portrait;margin:10mm");
    },
    printInvoicePreparation = () => {
      if (!activeAppointment) return;
      printWithTemporaryPage(
        "print-invoice-preparation",
        "size:A4 portrait;margin:0",
        60,
      );
    },
    persistGeometryState = async (
      nextAppointments: Appt[],
      nextGeometryDrafts: StandaloneGeometryReport[],
      action: string,
      detail: string,
    ) => {
      syncBlockedUntil.current = Date.now() + 8000;
      const response = await fetch("/api/state", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          state: { appointments: nextAppointments.filter(item => !appointments.some(old => old.id === item.id && JSON.stringify(old) === JSON.stringify(item))), geometryDrafts: nextGeometryDrafts },
          action,
          entity: "Laudo de geometria",
          detail,
        }),
      });
      if (!response.ok)
        throw new Error("A alteração ficou neste computador, mas não foi confirmada no banco compartilhado.");
    },
    saveGeometryReportForAppointment = async (
      appointmentId: number,
      geometryReport: any,
    ) => {
      const source = appointments.find((item) => item.id === appointmentId);
      if (!source) throw new Error("Atendimento não localizado.");
      const savedAt = new Date().toISOString();
      const updated: Appt = {
        ...source,
        geometryReport: {
          ...geometryReport,
          savedAt,
          savedBy: user.displayName,
        },
        lastEditedBy: user.displayName,
        lastEditedAt: savedAt,
        _updatedAt: Date.now(),
      };
      const nextAppointments = appointments.map((item) =>
        item.id === updated.id ? updated : item,
      );
      DISPLAY_APPT = updated;
      if (activeAppointment?.id === updated.id) setActiveAppointment(updated);
      setAppointments(nextAppointments);
      await persistGeometryState(
        nextAppointments,
        geometryDrafts,
        "Salvou laudo de geometria",
        `${updated.client} · ${updated.plate || "sem placa"}`,
      );
      setSavedAt(new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }));
      return updated;
    },
    saveGeometryReport = async (geometryReport: any) => {
      if (!activeAppointment) throw new Error("Atendimento não localizado.");
      return saveGeometryReportForAppointment(activeAppointment.id, geometryReport);
    },
    createGeometryDraft = async (data: Pick<StandaloneGeometryReport, "client" | "vehicle" | "plate" | "km">) => {
      const now = new Date().toISOString();
      const draft: StandaloneGeometryReport = {
        id: Date.now(),
        client: data.client.trim() || "Cliente avulso",
        vehicle: data.vehicle.trim() || "Veículo não informado",
        plate: data.plate.trim().toLocaleUpperCase("pt-BR"),
        km: data.km.trim(),
        createdAt: now,
        createdBy: user.displayName,
      };
      const nextDrafts = [draft, ...geometryDrafts];
      setGeometryDrafts(nextDrafts);
      await persistGeometryState(
        appointments,
        nextDrafts,
        "Criou laudo avulso",
        `${draft.client} · ${draft.plate || "sem placa"}`,
      );
      return draft;
    },
    saveGeometryDraftReport = async (draftId: number, geometryReport: any) => {
      const savedAt = new Date().toISOString();
      const source = geometryDrafts.find((item) => item.id === draftId);
      if (!source) throw new Error("Laudo avulso não localizado.");
      const updated: StandaloneGeometryReport = {
        ...source,
        updatedAt: savedAt,
        report: {
          ...geometryReport,
          savedAt,
          savedBy: user.displayName,
        },
      };
      const nextDrafts = geometryDrafts.map((item) =>
        item.id === draftId ? updated : item,
      );
      setGeometryDrafts(nextDrafts);
      await persistGeometryState(
        appointments,
        nextDrafts,
        "Salvou laudo avulso",
        `${updated.client} · ${updated.plate || "sem placa"}`,
      );
      return updated;
    },
    linkGeometryDraft = async (draftId: number, appointmentId: number) => {
      const draft = geometryDrafts.find((item) => item.id === draftId);
      const target = appointments.find((item) => item.id === appointmentId);
      if (!draft?.report) throw new Error("Salve o laudo avulso antes de vinculá-lo.");
      if (!target) throw new Error("Atendimento para vínculo não localizado.");
      if (
        target.geometryReport &&
        !confirm(
          `O atendimento de ${target.client} já possui um laudo salvo. Deseja substituir pelo laudo avulso selecionado?`,
        )
      ) {
        throw new Error("Vínculo cancelado. O laudo já existente foi preservado.");
      }
      const linkedAt = new Date().toISOString();
      const updatedAppointment: Appt = {
        ...target,
        geometryReport: draft.report,
        lastEditedBy: user.displayName,
        lastEditedAt: linkedAt,
        _updatedAt: Date.now(),
      };
      const nextAppointments = appointments.map((item) =>
        item.id === appointmentId ? updatedAppointment : item,
      );
      const nextDrafts = geometryDrafts.map((item) =>
        item.id === draftId
          ? {
              ...item,
              linkedAppointmentId: appointmentId,
              linkedAt,
              linkedBy: user.displayName,
              updatedAt: linkedAt,
            }
          : item,
      );
      setAppointments(nextAppointments);
      setGeometryDrafts(nextDrafts);
      await persistGeometryState(
        nextAppointments,
        nextDrafts,
        "Vinculou laudo avulso ao atendimento",
        `${target.client} · ${target.plate || "sem placa"}`,
      );
      return updatedAppointment;
    },
    messageParts = groupMessageParts(parts, roundStep),
    messageServices = [
      ...selectedServices.map((i: number) => ({
        name: SERVICES[i][0],
        qty: serviceQty[i] ?? 0,
        total: servicePrice(i, servicePrices, serviceCourtesy) * (serviceQty[i] ?? 0),
        courtesy: serviceIsComplimentary(i, serviceCourtesy),
      })),
      ...manualServices
        .filter((x: any) => x.name)
        .map((x: any) => ({
          name: x.name,
          qty: x.qty,
          total: x.qty * x.value,
          courtesy: false,
        })),
    ],
    quote = `${renderMessageTemplate(
      templates.orcamento || defaultTemplates.orcamento,
      DISPLAY_APPT,
    )}\n\nPEÇAS\n${
      messageParts.length
        ? messageParts
            .map(
              (part) =>
                `${part.qty}x ${part.item}${part.brand ? ` ${part.brand}` : ""} — ${brl(part.total)}`,
            )
            .join("\n")
        : "Nenhuma peça"
    }\n\nSERVIÇOS\n${
      messageServices.length
        ? messageServices
            .map(
              (service) =>
                `${service.qty}x ${service.name} — ${service.courtesy ? "Cortesia" : brl(service.total)}`,
            )
            .join("\n")
        : "Nenhum serviço"
    }\n\n${
      tireParts.length
        ? `TOTAL À VISTA: ${brl(totalCash)}\nTOTAL PARCELADO: ${brl(totalInstallment)}\n(Pneus com acréscimo de 10% no parcelamento)${
            proposalPaymentOptions.pix || hasCardInstallments || proposalPaymentOptions.card10
              ? `\n\nPagamento:\n${[
                  proposalPaymentOptions.pix
                    ? `• Pix com 5% de desconto em peças e serviços (pneus sem desconto): ${brl(pixTotal)}`
                    : "",
                  hasCardInstallments
                    ? cardInstallments.map((installments) => `• Cartão: ${installments}x de ${brl(totalInstallment / installments)} sem juros`).join("\n")
                    : "",
                  proposalPaymentOptions.card10
                    ? `• Cartão em 10x (${card10ProviderLabel}): 10x de ${brl(card10ProviderTotal / 10)} (taxa de ${card10ProviderRate}%)`
                    : "",
                ]
                  .filter(Boolean)
                  .join("\n")}`
              : ""
          }`
        : `TOTAL: ${brl(total)}${
            proposalPaymentOptions.pix || hasCardInstallments || proposalPaymentOptions.card10
              ? `\n\nPagamento:\n${[
                  proposalPaymentOptions.pix
                    ? `• Pix com 5% de desconto: ${brl(pixTotal)}`
                    : "",
                  hasCardInstallments
                    ? cardInstallments.map((installments) => `• Cartão: ${installments}x de ${brl(total / installments)} sem juros`).join("\n")
                    : "",
                  proposalPaymentOptions.card10
                    ? `• Cartão em 10x (${card10ProviderLabel}): 10x de ${brl(card10ProviderTotal / 10)} (taxa de ${card10ProviderRate}%)`
                    : "",
                ]
                  .filter(Boolean)
                  .join("\n")}`
              : ""
          }`
    }`;
  return (
    <div className={darkMode ? "app dark" : "app"}>
      <style>{`.app{${Object.entries(statusColors).map(([key, color]) => `--status-${key}:${color};`).join("")}}`}</style>
      <aside>
        <Logo />
        <nav>
          {nav.map((n) => (
            <button
              className={view === n[0] ? "on" : ""}
              onClick={() => {
                if (["avaliacao", "orcamento", "proposta", "torque"].includes(n[0])) {
                  setActiveAppointment(null);
                  setView("agenda");
                  scrollTo(0, 0);
                  return;
                }
                go(n[0]);
              }}
              key={n[0]}
            >
              <i>{n[2]}</i>
              {n[1]}
            </button>
          ))}
        </nav>
        <div className="user">
          {user.displayName.slice(0, 2).toUpperCase()}{" "}
          <span>
            <b>{user.displayName}</b>
            <small>Usuário conectado</small>
          </span>
          <button onClick={() => { if (pendingSave.current) { alert("Há alterações ainda não confirmadas. Aguarde o salvamento antes de sair."); return; } onLogout(); }}>Sair</button>
        </div>
      </aside>
      <main>
        <header>
          <div>
            <h1>{view === "proposta" && activeAppointment?.status === "servico" ? "Orçamento aprovado" : TITLES[view][0]}</h1>
            <p>{view === "proposta" && activeAppointment?.status === "servico" ? "Confira e imprima o orçamento aprovado para o cliente." : TITLES[view][1]}</p>
          </div>
          <div className="header-actions">
            <button onClick={() => setDarkMode(!darkMode)}>
              {darkMode ? "☀ Modo claro" : "☾ Modo escuro"}
            </button>
            <button onClick={() => setCosts(!costs)}>
              {costs
                ? "◉ Custos e margens visíveis"
                : "⊘ Custos e margens ocultos"}
            </button>
          </div>
        </header>
        <style>{`@media print{.database-save-status{display:none!important}}`}</style>
        <div className="database-save-status" role="status" style={{ margin: "6px 0", padding: "8px 12px", borderRadius: 6, fontSize: 13, background: databaseSaveStatus === "error" ? "#fce8e6" : databaseSaveStatus === "pending" ? "#fff4cf" : "#e5f5e9", color: databaseSaveStatus === "error" ? "#96201b" : "#254432" }}>
          {databaseSaveStatus === "saved" ? "✓ Alterações confirmadas no banco compartilhado" : databaseSaveStatus === "pending" ? "Salvando no banco compartilhado… Aguarde a confirmação antes de fechar." : `⚠ Não foi possível salvar: ${databaseSaveError}. Tentando novamente. Não feche esta tela.`}
        </div>
        {view === "agenda" && (
          <Agenda
            data={appointments}
            holidays={holidays}
            add={() => setModal(true)}
            showOpenQuotes={() => {
              setReportStartMode("abertos");
              setView("orcamentos_abertos");
              scrollTo(0, 0);
            }}
            showInProgress={() => {
              setReportStartMode("andamento");
              setView("relatorios");
              scrollTo(0, 0);
            }}
            start={(a: Appt, destination: "default" | "proposta" = "default") => {
              const openProposalDirectly = destination === "proposta";
              if (
                a.type !== "bloqueio" &&
                a.type !== "revisao" &&
                a.status === "agendado" &&
                !a.serviceScheduled &&
                a.budget?.processStatus !== "Finalizado" &&
                !openProposalDirectly
              ) {
                setEvaluationEntry(a);
                return;
              }
              const shouldStartScheduled =
                  !openProposalDirectly &&
                  !!a.serviceScheduled &&
                  !a.inProgress &&
                  a.date <= iso(new Date()),
                shouldStart =
                  shouldStartScheduled ||
                  (!openProposalDirectly &&
                    !a.startedAt &&
                    a.status === "agendado" &&
                    a.type !== "revisao" &&
                    a.type !== "bloqueio"),
                opened: Appt = shouldStart
                  ? {
                      ...a,
                      startedAt: new Date().toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      }),
                      status: shouldStartScheduled ? "servico" : a.status,
                      inProgress: shouldStartScheduled ? true : a.inProgress,
                      vehicleEnteredAt:
                        shouldStartScheduled
                          ? a.vehicleEnteredAt || new Date().toISOString()
                          : a.vehicleEnteredAt,
                      _updatedAt: Date.now(),
                    }
                  : a;
              DISPLAY_APPT = opened;
              setActiveAppointment(opened);
              setServiceScheduleDate(a.serviceScheduledFor ?? "");
              setServiceScheduleTime(a.serviceScheduledTime ?? "");
              setEvaluator(a.tech ?? availableTechs[0] ?? "");
              setStarted(opened.startedAt ?? "");
              if (shouldStart)
                setAppointments((list) =>
                  list.map((item) => (item.id === opened.id ? opened : item)),
                );
              setStatus(a.evaluation?.status ?? {});
              setQuoteItems(a.evaluation?.quoteItems ?? {});
              setQuoteExclusions(a.evaluation?.quoteExclusions ?? {});
              setCustom(a.evaluation?.custom ?? []);
              setEvaluationNotes(a.evaluation?.notes ?? {});
              setChecks(a.conference?.checks ?? {});
              setGeometry(a.conference?.geometry ?? {});
              setFinalization(
                a.conference?.finalization ?? {
                  serviceCompleted: false,
                  vehicleReleased: false,
                  clientOriented: false,
                  note: "",
                  technician: a.tech ?? "",
                  executor: "",
                  checker: "",
                },
              );
              setCheckOpen(false);
              setPartsOpen(false);
              setServicesOpen(false);
              setTorqueOpen({
                front: false,
                safe: false,
                rear: false,
                tq: false,
                final: false,
              });
              if (a.budget) {
                setParts(sanitizeBudgetParts(a.budget.parts));
                setSelectedServices(a.budget.selectedServices ?? []);
                setServiceQty(a.budget.serviceQty ?? {});
                setServicePrices(a.budget.servicePrices ?? {});
                setServiceCourtesy(a.budget.serviceCourtesy ?? {});
                setManualServices(a.budget.manualServices ?? []);
                setProposalPaymentOptions({ pix: true, card: true, card10: false, ...(a.budget.proposalPaymentOptions ?? {}) });
                setPatioNotes(a.budget.patioNotes ?? "");
                setBudgetExclusions(a.budget.exclusions ?? {});
                setProcessStatus(a.budget.processStatus ?? "Em andamento");
              } else if (
                a.status === "agendado" ||
                activeAppointment?.id !== a.id
              ) {
                setParts([]);
                setSelectedServices([]);
                setServiceQty({});
                setServicePrices({});
                setServiceCourtesy({});
                setManualServices([]);
                setProposalPaymentOptions({ pix: true, card: true, card10: false });
                setPatioNotes("");
                setBudgetExclusions({});
                setProcessStatus("Em andamento");
              }
              setView(
                openProposalDirectly
                  ? "proposta"
                  : a.type === "revisao" && !a.review
                    ? "revisao"
                    : a.budget?.processStatus === "Finalizado"
                      ? "atendimento"
                      : opened.status === "servico"
                        ? "torque"
                        : opened.status === "avaliou"
                          ? "orcamento"
                          : "avaliacao",
              );
              scrollTo(0, 0);
            }}
            edit={(a: Appt) => setModal(a)}
            preview={(a: Appt) => setAttendancePreview(a)}
            printPreAttendance={(a: Appt) => {
              // A impressão não pode disputar com a sincronização automática,
              // principalmente logo depois de aprovar e agendar um orçamento.
              // Nesse intervalo o servidor ainda pode conter a versão anterior
              // da agenda; bloquear a leitura evita que o card recém-criado
              // desapareça ao voltar da janela de impressão.
              syncBlockedUntil.current = Math.max(
                syncBlockedUntil.current,
                Date.now() + 10000,
              );
              const hasApprovedBudget =
                (a.budget?.parts?.length ?? 0) > 0 ||
                (a.budget?.selectedServices?.length ?? 0) > 0 ||
                (a.budget?.manualServices?.length ?? 0) > 0;
              setPreAttendanceShowValues(
                hasApprovedBudget &&
                  window.confirm(
                    "Deseja mostrar os valores do orçamento aprovado nesta impressão?\n\nOK: imprimir com valores.\nCancelar: imprimir somente os itens e quantidades.",
                  ),
              );
              setPreAttendancePrint({
                ...a,
                budget: a.budget
                  ? {
                      ...a.budget,
                      parts: [...(a.budget.parts ?? [])],
                      selectedServices: [...(a.budget.selectedServices ?? [])],
                      serviceQty: { ...(a.budget.serviceQty ?? {}) },
                      servicePrices: { ...(a.budget.servicePrices ?? {}) },
                      serviceCourtesy: { ...(a.budget.serviceCourtesy ?? {}) },
                      manualServices: [...(a.budget.manualServices ?? [])],
                    }
                  : undefined,
              });
              // Aguarda a ficha receber os dados do cliente antes de abrir a impressão.
              window.setTimeout(
                () => printWithTemporaryPage("print-pre-attendance", "size:A4 portrait;margin:8mm 10mm"),
                80,
              );
            }}
            printAttendanceEvaluation={(a: Appt) => {
              setAttendanceEvaluationPrint(a);
              // A ficha é própria para o verso da pré-atendimento e recebe
              // os dados do cliente antes de chamar a janela de impressão.
              window.setTimeout(
                () => printWithTemporaryPage("print-attendance-evaluation", "size:A4 portrait;margin:0"),
                80,
              );
            }}
            revertApprovedService={(a: Appt) => {
              const alreadyOpenBudget =
                a.status === "avaliou" &&
                !a.serviceScheduled &&
                a.budget?.processStatus !== "Finalizado";
              if (
                !window.confirm(
                  alreadyOpenBudget
                    ? `Retirar ${a.client} da agenda e manter somente o orçamento em aberto?\n\nOs itens e valores permanecerão registrados em Orçamentos em aberto.`
                    : `Voltar o atendimento de ${a.client} para orçamento em aberto?\n\nUse esta opção somente se o serviço ainda não foi executado. O agendamento e a aprovação serão desfeitos, mas os itens e valores do orçamento serão preservados.`,
                )
              )
                return;
              const now = new Date().toISOString();
              const relatedIds = new Set<number>([
                a.id,
                ...(a.sourceAppointmentId ? [a.sourceAppointmentId] : []),
              ]);
              appointments.forEach((item) => {
                if (item.sourceAppointmentId === a.id) relatedIds.add(item.id);
              });
              const revert = (item: Appt): Appt => ({
                ...item,
                status: "avaliou",
                serviceScheduled: false,
                hiddenFromAgenda: true,
                revertedScheduleCopy: !!item.sourceAppointmentId,
                serviceAppointmentId: undefined,
                inProgress: false,
                startedAt: undefined,
                vehicleEnteredAt: undefined,
                budget: item.budget
                  ? { ...item.budget, processStatus: "Em andamento" }
                  : item.budget,
                lastEditedBy: user.displayName,
                lastEditedAt: now,
                _updatedAt: Date.now(),
              });
              setAppointments((list) =>
                list.map((item) => relatedIds.has(item.id) ? revert(item) : item),
              );
              if (activeAppointment && relatedIds.has(activeAppointment.id))
                setActiveAppointment(revert(activeAppointment));
              alert("O cliente foi retirado da agenda. O orçamento em aberto e seus itens foram mantidos.");
            }}
            vehicleLeft={(a: Appt) => {
              if (
                !confirm(
                  `Confirmar que o veículo de ${a.client} saiu da oficina? A avaliação e o orçamento em aberto continuarão registrados.`,
                )
              )
                return;
              const now = new Date().toISOString(),
                updated: Appt = {
                  ...a,
                  inProgress: false,
                  lastEditedBy: user.displayName,
                  lastEditedAt: now,
                  _updatedAt: Date.now(),
                };
              syncBlockedUntil.current = Date.now() + 4000;
              setAppointments((list) =>
                list.map((item) => (item.id === updated.id ? updated : item)),
              );
              setActiveAppointment((current) =>
                current?.id === updated.id ? updated : current,
              );
              DISPLAY_APPT = updated;
            }}
            markNoShow={(a: Appt) => {
              const markAsNoShow = a.status !== "faltou";
              if (
                markAsNoShow &&
                !confirm(`Confirmar que ${a.client} faltou ao agendamento?`)
              )
                return;
              const now = new Date().toISOString();
              syncBlockedUntil.current = Date.now() + 4000;
              setAppointments((list) =>
                list.map((item) =>
                  item.id === a.id
                    ? {
                        ...item,
                        status: markAsNoShow
                          ? "faltou"
                          : item.statusBeforeNoShow ?? "agendado",
                        inProgress: markAsNoShow
                          ? false
                          : item.inProgressBeforeNoShow ?? false,
                        statusBeforeNoShow: markAsNoShow
                          ? item.status
                          : undefined,
                        inProgressBeforeNoShow: markAsNoShow
                          ? item.inProgress
                          : undefined,
                        noShowMarkedBy: markAsNoShow
                          ? user.displayName
                          : undefined,
                        noShowMarkedAt: markAsNoShow ? now : undefined,
                        lastEditedBy: user.displayName,
                        lastEditedAt: now,
                        _updatedAt: Date.now(),
                      }
                    : item,
                ),
              );
            }}
            remove={(a: Appt) => {
              if (
                confirm(
                  `ATENÇÃO: deseja realmente excluir ${a.type === "bloqueio" ? "esta ausência" : `o agendamento de ${a.client}`}?`,
                )
              ) {
                syncBlockedUntil.current = Date.now() + 4000;
                setDeletedAppointmentIds((ids) => [...new Set([...ids, a.id])]);
                setAppointments((list) => list.filter((x) => x.id !== a.id));
              }
            }}
            message={(text: string, phone = "", appointment?: Appt) => {
              setQuoteMessageFor(null);
              setConfirmationMessageFor(null);
              setMessageAppointmentId(appointment?.id ?? null);
              setMessagePhone(phone);
              setMessage(text);
            }}
            confirmationTemplate={templates.confirmacao}
            prepareConfirmation={(appointment: Appt, text: string) => {
              setQuoteMessageFor(null);
              setConfirmationMessageFor(appointment.id);
              setMessageAppointmentId(appointment.id);
              setMessagePhone(appointment.phone || "");
              setMessage(text);
            }}
          />
        )}
        {view === "orcamento_whats" && (
          <WhatsAppQuoteStart
            quickServiceIndexes={quickQuoteServiceIndexes}
            onOpenReports={() => {
              setView("orcamentos_whats");
              scrollTo(0, 0);
            }}
            onStart={({ date, client, vehicle, plate, phone, mode }) => {
              const now = new Date().toISOString();
              const created: Appt = {
                id: Date.now(),
                date,
                time: "",
                client,
                phone,
                vehicle,
                plate,
                km: "",
                note: "Orçamento solicitado pelo WhatsApp.",
                type: "cliente",
                appointmentServiceType:
                  mode === "rapido"
                    ? "alinhamento_balanceamento"
                    : "pecas",
                status: "avaliou",
                quoteChannel: "whatsapp",
                quoteMode: mode,
                createdAt: now,
                lastEditedBy: user.displayName,
                lastEditedAt: now,
                _updatedAt: Date.now(),
              };
              DISPLAY_APPT = created;
              setActiveAppointment(created);
              setAppointments((list) => [created, ...list]);
              setStatus({});
              setQuoteItems({});
              setQuoteExclusions({});
              setCustom([]);
              setEvaluationNotes({});
              setParts([]);
              const quickServices = mode === "rapido" ? quickQuoteServiceIndexes : [];
              setSelectedServices(quickServices);
              setServiceQty(Object.fromEntries(quickServices.map((index) => [index, 1])));
              setServicePrices({});
              setServiceCourtesy({});
              setManualServices([]);
              setProposalPaymentOptions({ pix: true, card: true, card10: false });
              setPatioNotes("");
              setBudgetExclusions({});
              setStarted("");
              setView(mode === "rapido" ? "orcamento_rapido_whats" : "avaliacao");
              scrollTo(0, 0);
            }}
          />
        )}
        {view === "orcamento_rapido_whats" && activeAppointment && (
          <QuickWhatsQuote
            appointment={activeAppointment}
            quickServiceIndexes={quickQuoteServiceIndexes}
            selectedServices={selectedServices}
            setSelectedServices={setSelectedServices}
            serviceQty={serviceQty}
            setServiceQty={setServiceQty}
            servicePrices={servicePrices}
            setServicePrices={setServicePrices}
            onBack={() => {
              setDeletedAppointmentIds((ids) => [...new Set([...ids, activeAppointment.id])]);
              setAppointments((list) => list.filter((item) => item.id !== activeAppointment.id));
              setActiveAppointment(null);
              setView("orcamento_whats");
              scrollTo(0, 0);
            }}
            onContinue={() => {
              const now = new Date().toISOString();
              const updated: Appt = {
                ...activeAppointment,
                budget: {
                  parts: [], selectedServices, serviceQty, servicePrices,
                  serviceCourtesy: {}, manualServices: [],
                  proposalPaymentOptions: { pix: true, card: true, card10: false },
                  patioNotes: "", exclusions: {}, processStatus: "Em andamento",
                },
                budgetEditedBy: user.displayName, budgetEditedAt: now,
                lastEditedBy: user.displayName, lastEditedAt: now, _updatedAt: Date.now(),
              };
              DISPLAY_APPT = updated;
              setActiveAppointment(updated);
              setAppointments((list) => list.map((item) => item.id === updated.id ? updated : item));
              setView("proposta");
              scrollTo(0, 0);
            }}
          />
        )}
        {view === "avaliacao_manual" && (
          <ManualEvaluationSheet
            close={() => {
              setView("agenda");
              scrollTo(0, 0);
            }}
          />
        )}
        {view === "laudos" && (
          <GeometryReportsHub
            appointments={appointments}
            drafts={geometryDrafts}
            currentUser={user}
            onCreateDraft={createGeometryDraft}
            onSaveDraft={saveGeometryDraftReport}
            onSaveAppointment={saveGeometryReportForAppointment}
            onLinkDraft={linkGeometryDraft}
          />
        )}
        {view === "revisao" && activeAppointment && (
          <section className="page">
            <Vehicle />
            <ReviewScreen
              appointment={activeAppointment}
              appointments={appointments}
              techs={availableTechs}
              onBack={() => {
                if (
                  confirm(
                    "Você já salvou a revisão?\n\nOK: sair para a agenda.\nCancelar: continuar nesta tela para salvar.",
                  )
                )
                  go("agenda");
              }}
              onSave={(review: ReviewState) => {
                syncBlockedUntil.current = Date.now() + 4000;
                const withService = !!activeAppointment.reviewWithService,
                  finishedAt = new Date().toISOString(),
                  finishedBudget: BudgetState = {
                    parts: activeAppointment.budget?.parts ?? [],
                    selectedServices:
                      activeAppointment.budget?.selectedServices ?? [],
                    serviceQty: activeAppointment.budget?.serviceQty ?? {},
                    servicePrices:
                      activeAppointment.budget?.servicePrices ?? {},
                    serviceCourtesy:
                      activeAppointment.budget?.serviceCourtesy ?? {},
                    manualServices:
                      activeAppointment.budget?.manualServices ?? [],
                    proposalPaymentOptions: { pix: true, card: true, card10: false, ...(activeAppointment.budget?.proposalPaymentOptions ?? {}) },
                    patioNotes: activeAppointment.budget?.patioNotes ?? "",
                    processStatus: "Finalizado",
                    internalReview:
                      activeAppointment.budget?.internalReview,
                  };
                const updated: Appt = {
                  ...activeAppointment,
                  status: withService ? "agendado" : "servico",
                  inProgress: withService
                    ? activeAppointment.inProgress
                    : false,
                  startedAt: withService
                    ? activeAppointment.startedAt ||
                      new Date().toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })
                    : activeAppointment.startedAt,
                  review,
                  budget: withService
                    ? activeAppointment.budget
                    : finishedBudget,
                  conference: withService
                    ? activeAppointment.conference
                    : {
                        checks: activeAppointment.conference?.checks ?? {},
                        geometry: activeAppointment.conference?.geometry ?? {},
                        finalizedAt: finishedAt,
                        finalizedBy: user.displayName,
                        finalization: {
                          serviceCompleted: true,
                          vehicleReleased: true,
                          clientOriented: true,
                          note: review.notes,
                          technician: review.reviewer,
                          executor: review.reviewer,
                          checker: user.displayName,
                        },
                      },
                  lastEditedBy: user.displayName,
                  lastEditedAt: finishedAt,
                  _updatedAt: Date.now(),
                };
                DISPLAY_APPT = updated;
                setActiveAppointment(updated);
                setAppointments((list) =>
                  list.map((a) => (a.id === updated.id ? updated : a)),
                );
                setSavedAt(
                  new Date().toLocaleTimeString("pt-BR", {
                    hour: "2-digit",
                    minute: "2-digit",
                  }),
                );
                setStarted(updated.startedAt ?? "");
                if (!withService) setProcessStatus("Finalizado");
                setView(withService ? "avaliacao" : "agenda");
                scrollTo(0, 0);
              }}
            />
          </section>
        )}
        {["avaliacao", "orcamento", "proposta", "geometria", "torque"].includes(view) &&
          activeAppointment && (
            <section className="page">
              <Vehicle />
              <Steps view={view} go={go} />
              <StageActions
                view={view}
                status={processStatus}
                setStatus={setProcessStatus}
                hideStatus={activeAppointment?.quoteChannel === "whatsapp"}
                printPalette={printPalette}
                setPrintPalette={setPrintPalette}
                printNoValues={printNoValues}
                printStage={printStage}
                exit={() => {
                  if (
                    confirm(
                      "Você já salvou as alterações?\n\nOK: sair para a agenda.\nCancelar: continuar nesta tela para salvar.",
                    )
                  ) {
                    go("agenda");
                  }
                }}
                save={() => {
                  syncBlockedUntil.current = Date.now() + 4000;
                  setSavedAt(
                    new Date().toLocaleTimeString("pt-BR", {
                      hour: "2-digit",
                      minute: "2-digit",
                    }),
                  );
                  if (activeAppointment) {
                    const evaluation =
                      view === "avaliacao"
                        ? {
                            status,
                            quoteItems,
                            custom,
                            notes: evaluationNotes,
                          }
                        : activeAppointment.evaluation;
                    const budget =
                      view === "avaliacao"
                        ? activeAppointment.budget
                        : {
                            parts,
                            selectedServices,
                            serviceQty,
                            servicePrices,
                            serviceCourtesy,
                            manualServices,
                            proposalPaymentOptions,
                            patioNotes,
                            processStatus,
                            internalReview:
                              activeAppointment.budget?.internalReview,
                          };
                    const updated: Appt = {
                      ...activeAppointment,
                      startedAt:
                        view === "avaliacao"
                          ? started || activeAppointment.startedAt
                          : activeAppointment.startedAt,
                      status:
                        view === "avaliacao"
                          ? "avaliou"
                          : activeAppointment.status,
                      tech: evaluator,
                      ...(view === "avaliacao"
                        ? {
                            evaluationRecordedBy: user.displayName,
                            evaluationRecordedAt: new Date().toISOString(),
                          }
                        : {}),
                      ...(["orcamento", "proposta"].includes(view)
                        ? {
                            budgetEditedBy: user.displayName,
                            budgetEditedAt: new Date().toISOString(),
                          }
                        : {}),
                      lastEditedBy: user.displayName,
                      lastEditedAt: new Date().toISOString(),
                      evaluation,
                      budget,
                      conference:
                        view === "torque"
                          ? {
                              checks,
                              geometry,
                              finalization,
                              finalizedBy:
                                processStatus === "Finalizado"
                                  ? (activeAppointment.conference
                                      ?.finalizedBy ?? user.displayName)
                                  : activeAppointment.conference?.finalizedBy,
                              finalizedAt:
                                processStatus === "Finalizado"
                                  ? (activeAppointment.conference
                                      ?.finalizedAt ?? new Date().toISOString())
                                  : undefined,
                            }
                          : activeAppointment.conference,
                      _updatedAt: Date.now(),
                    };
                    DISPLAY_APPT = updated;
                    setActiveAppointment(updated);
                    setAppointments((list) =>
                      list.map((a) => (a.id === updated.id ? updated : a)),
                    );
                    if (view === "avaliacao") {
                      setView("agenda");
                      scrollTo(0, 0);
                    }
                  }
                }}
                savedAt={savedAt}
              />
              {view === "avaliacao" && (
                <>
                  {(activeAppointment?.evaluation ||
                    activeAppointment?.budget) && (
                    <div className="reverse-evaluation-bar">
                      <span>
                        <b>Precisa refazer esta avaliação?</b>
                        <small>
                          Estorne para apagar a avaliação e o orçamento antigos
                          e começar um novo preenchimento.
                        </small>
                      </span>
                      <button onClick={reverseEvaluation}>
                        ↺ Estornar avaliação
                      </button>
                    </div>
                  )}
                  <div className="startbox">
                    <label>
                      Quem está avaliando
                      <select
                        value={evaluator}
                        onChange={(e) => setEvaluator(e.target.value)}
                      >
                        {availableTechs.map((x) => (
                          <option key={x}>{x}</option>
                        ))}
                      </select>
                    </label>
                    <span className="scheduled-time">
                      Horário agendado<b>{DISPLAY_APPT.time}</b>
                    </span>
                    <label className="started-time">
                      Início do atendimento
                      <input
                        type="time"
                        value={started}
                        onChange={(e) => setStarted(e.target.value)}
                      />
                    </label>
                    <button
                      onClick={() =>
                        setStarted(
                          new Date().toLocaleTimeString("pt-BR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          }),
                        )
                      }
                    >
                      Usar horário atual
                    </button>
                  </div>
                  <Collapse
                    title="⚙ Suspensão e peças do veículo"
                    subtitle="Checklist de avaliação e itens para orçamento"
                    open={checkOpen}
                    set={() => setCheckOpen(!checkOpen)}
                  >
                    <div className="inspection-tools">
                      <label className="inspection-search">
                        <b>Pesquisar peça na avaliação</b>
                        <input
                          type="search"
                          value={evaluationSearch}
                          onChange={(e) => setEvaluationSearch(e.target.value)}
                          placeholder="Digite, por exemplo: amortecedor, pneu ou pivô"
                        />
                        <small>
                          As peças encontradas sobem para o início. A lista
                          completa permanece abaixo.
                        </small>
                      </label>
                      <button
                        className="additem"
                        onClick={() =>
                          setCustom([...custom, "Novo item personalizado"])
                        }
                      >
                        + Adicionar item manualmente
                      </button>
                      <span>
                        <b>Estado da peça</b>
                        <small>
                          <i className="state-dot blank" /> Não avaliado{" "}
                          <i className="state-dot green" /> Bom{" "}
                          <i className="state-dot yellow" /> Atenção{" "}
                          <i className="state-dot red" /> Urgente
                        </small>
                      </span>
                      <button
                        className="clear-quotes"
                        onClick={() => { setQuoteItems({}); setQuoteExclusions({}); }}
                      >
                        Desmarcar todos (Orçar)
                      </button>
                    </div>
                    <div className="quote-selection-summary">
                      <b>
                        Itens selecionados para orçamento (
                        {
                          [...ITEMS, ...custom].filter(
                            (_, i) => quoteItems[i + 1],
                          ).length
                        }
                        )
                      </b>
                      <span>
                        {[...ITEMS, ...custom].some((_, i) => quoteItems[i + 1])
                          ? [...ITEMS, ...custom]
                              .filter((_, i) => quoteItems[i + 1])
                              .map((item) => <i key={item}>{item}</i>)
                          : "Nenhum item selecionado."}
                      </span>
                    </div>
                    <div className="inspection">
                      {evaluationRows.map(({ name: x, index: i }) => (
                        <div
                          className={
                            quoteItems[i + 1] ? "row quote-selected" : "row"
                          }
                          key={
                            i < ITEMS.length
                              ? `item-${i}`
                              : `manual-${i - ITEMS.length}`
                          }
                        >
                          <small>{String(i + 1).padStart(2, "0")}</small>
                          <label className="quote-check">
                            <input
                              type="checkbox"
                              checked={!!quoteItems[i + 1]}
                              onChange={(e) => {
                                const checked = e.target.checked;
                                setQuoteItems({
                                  ...quoteItems,
                                  [i + 1]: checked,
                                });
                                if (checked)
                                  setStatus({
                                    ...status,
                                    [i + 1]: "r",
                                  });
                              }}
                            />{" "}
                            Orçar
                          </label>
                          {i >= ITEMS.length ? (
                            <input
                              className="manual-item-name"
                              value={x}
                              aria-label="Nome do item manual"
                              onChange={(e) => {
                                const next = [...custom];
                                next[i - ITEMS.length] = e.target.value;
                                setCustom(next);
                              }}
                            />
                          ) : (
                            <b>{x}</b>
                          )}
                          {quoteItems[i + 1] && quoteExclusions[i + 1] && (
                            <small className="quote-excluded-note">Fora do orçamento: {quoteExclusions[i + 1]}</small>
                          )}
                          <div className="lights">
                            {[
                              ["na", "Não avaliado"],
                              ["g", "Verde"],
                              ["y", "Amarelo"],
                              ["r", "Vermelho"],
                            ].map((s) => (
                              <button
                                title={s[1]}
                                aria-label={s[1]}
                                className={
                                  (status[i + 1] || "na") === s[0]
                                    ? s[0] + " hit"
                                    : s[0]
                                }
                                onClick={() =>
                                  setStatus({
                                    ...status,
                                    [i + 1]:
                                      s[0] === "na"
                                        ? ""
                                        : status[i + 1] === s[0]
                                          ? ""
                                          : s[0],
                                  })
                                }
                                key={s[0]}
                              >
                                <i />
                              </button>
                            ))}
                          </div>
                          <input
                            placeholder="Observação / descrição"
                            value={evaluationNotes[i + 1] ?? ""}
                            onChange={(e) =>
                              setEvaluationNotes({
                                ...evaluationNotes,
                                [i + 1]: e.target.value,
                              })
                            }
                          />
                          {i >= ITEMS.length && (
                            <button
                              className="trash"
                              onClick={() => {
                                if (confirm("Excluir este item da avaliação?"))
                                  setCustom(
                                    custom.filter(
                                      (_, j) => j !== i - ITEMS.length,
                                    ),
                                  );
                              }}
                            >
                              🗑
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    <div className="inspection-bottom-actions">
                      <button
                        className="additem"
                        onClick={() =>
                          setCustom([...custom, "Novo item personalizado"])
                        }
                      >
                        + Adicionar item manualmente
                      </button>
                    </div>
                  </Collapse>
                  <Actions
                    back={() => go("agenda")}
                    next={() => {
                      const names = [...ITEMS, ...custom]
                          .map((name, i) => ({ name, index: i + 1 }))
                          .filter(({ index }) => quoteItems[index] && !quoteExclusions[index]),
                        nextParts = [...parts];
                      for (const { name, index } of names) {
                        if (
                          !nextParts.some(
                            (p) =>
                              p.item.trim().toLocaleUpperCase("pt-BR") ===
                              name.trim().toLocaleUpperCase("pt-BR"),
                          )
                        )
                          nextParts.push({
                            item: titleCase(name),
                            brand: "",
                            supplier: "",
                            code: "",
                            qty: 1,
                            cost: 0,
                            margin: 0,
                            saleOverride: null,
                            manual: false,
                            evaluationIndex: index,
                          });
                      }
                      setParts(nextParts);
                      if (activeAppointment) {
                        const budget: BudgetState = {
                          parts: nextParts,
                          selectedServices,
                          serviceQty,
                          servicePrices,
                          serviceCourtesy,
                          manualServices,
                          proposalPaymentOptions,
                          patioNotes,
                          exclusions: budgetExclusions,
                          processStatus,
                        };
                        const updated: Appt = {
                          ...activeAppointment,
                          startedAt: started || activeAppointment.startedAt,
                          status: "avaliou",
                          tech: evaluator,
                          evaluationRecordedBy: user.displayName,
                          evaluationRecordedAt: new Date().toISOString(),
                          lastEditedBy: user.displayName,
                          lastEditedAt: new Date().toISOString(),
                          evaluation: {
                            status,
                            quoteItems,
                            quoteExclusions,
                            custom,
                            notes: evaluationNotes,
                          },
                          budget,
                          _updatedAt: Date.now(),
                        };
                        DISPLAY_APPT = updated;
                        setActiveAppointment(updated);
                        setAppointments((list) =>
                          list.map((a) => (a.id === updated.id ? updated : a)),
                        );
                      }
                      go("orcamento");
                    }}
                    b="Voltar à agenda"
                    n="Avançar para orçamento"
                  />
                </>
              )}
              {view === "orcamento" && budgetEditMode && (
                <section className="budget-edit-page">
                  <style>{`.budget-edit-page{max-width:1120px;margin:0 auto;padding:8px 0 28px}.budget-edit-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;margin:8px 0 16px}.budget-edit-head h2{margin:0;color:#172033}.budget-edit-head p{margin:5px 0 0;color:#637085}.budget-edit-section{border:1px solid #dce3eb;border-radius:14px;background:#fff;margin:13px 0;overflow:hidden;box-shadow:0 2px 7px #1720330d}.budget-edit-section h3{margin:0;padding:12px 16px;background:#f4f7fa;color:#172033;font-size:16px}.budget-edit-row{display:grid;grid-template-columns:minmax(0,1fr) 76px 118px 120px 42px;gap:12px;align-items:center;padding:11px 16px;border-top:1px solid #edf0f3}.budget-edit-row .budget-edit-name{font-weight:800;color:#27354c}.budget-edit-row small{display:block;color:#738096;margin-top:2px}.budget-edit-row input{width:100%;box-sizing:border-box;padding:8px;border:1px solid #ccd5e0;border-radius:7px}.budget-edit-row label{font-size:10px;font-weight:850;color:#627087}.budget-edit-new-fields{display:grid;grid-template-columns:1fr 1fr;gap:6px 8px}.budget-edit-new-fields label{display:grid;gap:3px;font-size:10px}.budget-edit-new-fields input{min-width:0!important;padding:7px!important;font-size:12px}.budget-edit-price{background:#fff9dd!important;border-color:#d7aa18!important;font-weight:850;color:#172033}.budget-edit-empty{padding:14px 16px;color:#7a8797;font-size:13px}.budget-edit-trash{border:0;border-radius:8px;background:#fff0f1;color:#bb2535;font-size:18px;line-height:32px;height:34px;cursor:pointer}.budget-edit-add-row{display:flex;flex-wrap:wrap;gap:0}.budget-edit-add{margin:12px 16px;padding:9px 12px;border-radius:8px;border:1px solid #2f78b7;background:#f2f8fd;color:#14578d;font-weight:800;cursor:pointer}.budget-edit-actions{display:flex;justify-content:flex-end;gap:10px;margin-top:18px}.budget-edit-actions button{padding:12px 16px;border-radius:9px;border:1px solid #b8c3d0;background:#fff;font-weight:850;cursor:pointer}.budget-edit-actions .primary{background:#2b9d54;color:#fff;border-color:#237f43}@media(max-width:620px){.budget-edit-head{display:block}.budget-edit-head button{margin-top:12px}.budget-edit-row{grid-template-columns:minmax(0,1fr) 36px}.budget-edit-row input,.budget-edit-row label{grid-column:1}.budget-edit-new-fields{grid-template-columns:1fr 1fr}.budget-edit-new-fields label{grid-column:auto}.budget-edit-row b{grid-column:1}.budget-edit-trash{grid-column:2;grid-row:1 / span 4}.budget-edit-actions{flex-direction:column}.budget-edit-actions button{width:100%}}`}</style>
                  <div className="budget-edit-head">
                    <div><h2>{approvedPartsAdditionMode ? "Incluir peças no orçamento aprovado" : "Alterar orçamento"}</h2><p>{approvedPartsAdditionMode ? "As peças já aprovadas permanecem no orçamento. Inclua abaixo somente as novas peças e salve para atualizar o total." : "Revise os itens por categoria. A lixeira sempre pede uma observação antes de retirar."}</p></div>
                    <button type="button" onClick={() => { setBudgetEditMode(false); setApprovedPartsAdditionMode(false); setView("orcamento"); scrollTo(0, 0); }}>Voltar à tela de orçamento</button>
                  </div>
                  <section className="budget-edit-section">
                    <h3>Peças</h3>
                    {parts.length === 0 && <div className="budget-edit-empty">Nenhuma peça incluída.</div>}
                    {parts.map((part: any, index: number) => <div className="budget-edit-row" key={`part-${index}`}>
                      {part.manual ? <span className="budget-edit-name budget-edit-new-fields"><label>Descrição<input aria-label="Descrição da nova peça" placeholder="Ex.: Amortecedor dianteiro" value={part.item || ""} onChange={(e) => setParts((current: any[]) => current.map((item, itemIndex) => itemIndex === index ? { ...item, item: titleCase(e.target.value) } : item))} /></label><label>Marca<input aria-label="Marca da nova peça" placeholder="Ex.: Kayaba" value={part.brand || ""} onChange={(e) => setParts((current: any[]) => current.map((item, itemIndex) => itemIndex === index ? { ...item, brand: titleCase(e.target.value) } : item))} /></label><label>Fornecedor<input aria-label="Fornecedor da nova peça" placeholder="Ex.: Compel" value={part.supplier || ""} onChange={(e) => setParts((current: any[]) => current.map((item, itemIndex) => itemIndex === index ? { ...item, supplier: titleCase(e.target.value) } : item))} /></label><label>Código<input aria-label="Código da nova peça" placeholder="Opcional" value={part.code || ""} onChange={(e) => setParts((current: any[]) => current.map((item, itemIndex) => itemIndex === index ? { ...item, code: e.target.value.toLocaleUpperCase("pt-BR") } : item))} /></label></span> : <span className="budget-edit-name">{part.item || "Peça sem descrição"}<small>{[part.brand, part.supplier, part.code].filter(Boolean).join(" · ") || "Sem marca, fornecedor ou código"}</small></span>}
                      <input aria-label={`Quantidade de ${part.item || "peça"}`} type="number" min="1" value={part.qty || ""} onChange={(e) => setParts((current: any[]) => current.map((item, itemIndex) => itemIndex === index ? { ...item, qty: +e.target.value } : item))} />
                      <label>Valor unitário R$<input className="budget-edit-price" aria-label={`Valor unitário de ${part.item || "peça"}`} type="number" min="0" step="0.01" inputMode="decimal" value={cashSaleOf(part, roundStep) || ""} onChange={(e) => { const value = +e.target.value; setParts((current: any[]) => current.map((item, itemIndex) => itemIndex === index ? { ...item, saleOverride: value, margin: item.cost > 0 ? Math.round((value / item.cost - 1) * 100) : 0 } : item)); }} /></label>
                      <b>{brl((part.qty || 0) * saleOf(part, roundStep))}</b>
                      <button type="button" className="budget-edit-trash" title="Excluir peça" aria-label={`Excluir ${part.item || "peça"}`} onClick={() => removeBudgetPart(part, index)}>🗑</button>
                    </div>)}
                    <div className="budget-edit-add-row">
                      <button type="button" className="budget-edit-add" onClick={() => setBudgetEvaluationPickerOpen((open) => !open)}>{budgetEvaluationPickerOpen ? "Fechar lista da avaliação" : "+ Incluir peça da avaliação inicial"}</button>
                      <button type="button" className="budget-edit-add" onClick={() => setParts((current: any[]) => [...current, { item: "", brand: "", supplier: "", code: "", qty: 1, cost: 0, margin: 0, saleOverride: null, manual: true }])}>+ Inserir nova peça</button>
                    </div>
                    {budgetEvaluationPickerOpen && <div className="budget-evaluation-options">{evaluationBudgetItems.map((entry) => {
                      const alreadyInBudget = parts.some((part: any) => evaluationIndexForPart(part) === entry.index || String(part.item ?? "").trim().toLocaleUpperCase("pt-BR") === entry.name.trim().toLocaleUpperCase("pt-BR"));
                      return <div className={alreadyInBudget ? "included" : ""} key={`edit-evaluation-${entry.index}`}><span><b>{entry.name}</b><small>{entry.exclusion ? `Retirado antes: ${entry.exclusion}` : entry.note || "Item da avaliação inicial"}</small></span><button type="button" disabled={alreadyInBudget} onClick={() => { const nextQuoteItems = { ...quoteItems, [entry.index]: true }, nextQuoteExclusions = { ...quoteExclusions }; delete nextQuoteExclusions[entry.index]; setParts((current: any[]) => [...current, { item: titleCase(entry.name), brand: "", supplier: "", code: "", qty: 1, cost: 0, margin: 0, saleOverride: null, manual: false, evaluationIndex: entry.index }]); setQuoteItems(nextQuoteItems); setQuoteExclusions(nextQuoteExclusions); persistEvaluationBudgetSelection(nextQuoteItems, nextQuoteExclusions); }}>{alreadyInBudget ? "Já incluído" : "Incluir"}</button></div>;
                    })}</div>}
                  </section>
                  {[
                    { title: "Alinhamento", services: selectedServices.filter((index) => SERVICE_GROUPS[3].indexes.includes(index)), manual: [] as any[] },
                    { title: "Mão de obra", services: selectedServices.filter((index) => !SERVICE_GROUPS[3].indexes.includes(index) && !SERVICE_GROUPS[4].indexes.includes(index)), manual: manualServices.map((service: any, index: number) => ({ service, index })).filter(({ service }: any) => !isGabaritagemManualService(service)) },
                    { title: "Gabaritagem", services: selectedServices.filter((index) => SERVICE_GROUPS[4].indexes.includes(index)), manual: manualServices.map((service: any, index: number) => ({ service, index })).filter(({ service }: any) => isGabaritagemManualService(service)) },
                  ].map((section) => <section className="budget-edit-section" key={section.title}>
                    <h3>{section.title}</h3>
                    {section.services.length === 0 && section.manual.length === 0 && <div className="budget-edit-empty">Nenhum item incluído nesta parte.</div>}
                    {section.services.map((serviceIndex) => <div className="budget-edit-row" key={`service-${serviceIndex}`}><span className="budget-edit-name">{SERVICES[serviceIndex]?.[0]}</span><input aria-label={`Quantidade de ${SERVICES[serviceIndex]?.[0]}`} type="number" min="1" value={serviceQty[serviceIndex] ?? ""} onChange={(e) => setServiceQty((current) => ({ ...current, [serviceIndex]: +e.target.value }))} /><label>Valor unitário R$<input className="budget-edit-price" aria-label={`Valor de ${SERVICES[serviceIndex]?.[0]}`} type="number" min="0" step="0.01" inputMode="decimal" value={servicePrice(serviceIndex, servicePrices) || ""} onChange={(e) => setServicePrices((current) => ({ ...current, [serviceIndex]: +e.target.value }))} /></label><b>{brl((serviceQty[serviceIndex] || 0) * servicePrice(serviceIndex, servicePrices))}</b><button type="button" className="budget-edit-trash" title="Excluir serviço" aria-label={`Excluir ${SERVICES[serviceIndex]?.[0]}`} onClick={() => removeBudgetService(SERVICES[serviceIndex]?.[0] || "este serviço", `service-${serviceIndex}`, () => setSelectedServices((current) => current.filter((value) => value !== serviceIndex)))}>🗑</button></div>)}
                    {section.manual.map(({ service, index }: any) => <div className="budget-edit-row" key={`manual-${index}`}><span className="budget-edit-name">{service.name || "Mão de obra sem descrição"}<small>Serviço manual</small></span><input aria-label={`Quantidade de ${service.name || "serviço manual"}`} type="number" min="1" value={service.qty || ""} onChange={(e) => setManualServices((current: any[]) => current.map((item, itemIndex) => itemIndex === index ? { ...item, qty: +e.target.value } : item))} /><label>Valor unitário R$<input className="budget-edit-price" aria-label={`Valor de ${service.name || "serviço manual"}`} type="number" min="0" step="0.01" inputMode="decimal" value={service.value || ""} onChange={(e) => setManualServices((current: any[]) => current.map((item, itemIndex) => itemIndex === index ? { ...item, value: +e.target.value } : item))} /></label><b>{brl((service.qty || 0) * (service.value || 0))}</b><button type="button" className="budget-edit-trash" title="Excluir serviço" aria-label={`Excluir ${service.name || "serviço manual"}`} onClick={() => removeBudgetService(service.name || "este serviço", `manual-${Date.now()}-${index}`, () => setManualServices((current: any[]) => current.filter((_, itemIndex) => itemIndex !== index)))}>🗑</button></div>)}
                  </section>)}
                  <div className="budget-edit-actions"><button type="button" onClick={() => { setBudgetEditMode(false); setApprovedPartsAdditionMode(false); setView("orcamento"); scrollTo(0, 0); }}>Voltar à tela de orçamento</button><button type="button" onClick={() => { setBudgetEditMode(false); setApprovedPartsAdditionMode(false); setView("proposta"); scrollTo(0, 0); }}>Voltar para proposta</button><button type="button" className="primary" onClick={() => { if (activeAppointment) { const updated = { ...activeAppointment, budget: { ...activeAppointment.budget, parts, selectedServices, serviceQty, servicePrices, serviceCourtesy, manualServices, proposalPaymentOptions, patioNotes, exclusions: budgetExclusions, processStatus }, budgetEditedBy: user.displayName, budgetEditedAt: new Date().toISOString(), lastEditedBy: user.displayName, lastEditedAt: new Date().toISOString(), _updatedAt: Date.now() }; DISPLAY_APPT = updated; setActiveAppointment(updated); setAppointments((current) => current.map((appointment) => appointment.id === updated.id ? updated : appointment)); } setBudgetEditMode(false); setApprovedPartsAdditionMode(false); setView("proposta"); scrollTo(0, 0); }}>{approvedPartsAdditionMode ? "Salvar peças adicionadas e voltar à proposta" : "Salvar alterações e voltar à proposta"}</button></div>
                </section>
              )}
              {view === "orcamento" && !budgetEditMode && (
                <>
                  <Collapse
                    title="▣ Peças para orçamento"
                    subtitle="Toque para abrir, preencher ou fechar"
                    open={partsOpen}
                    set={() => setPartsOpen(!partsOpen)}
                  >
                    <div className="card bare">
                      <div className="sectiontitle">
                        <Title
                          a="Peças para orçamento"
                          b="Informe os dados da peça. O valor de venda é calculado automaticamente e pode ser alterado."
                        />
                        <button
                          onClick={() =>
                            setParts([
                              ...parts,
                              {
                                item: "",
                                brand: "",
                                supplier: "",
                                code: "",
                                qty: 1,
                                cost: 0,
                                margin: 0,
                                saleOverride: null,
                                manual: true,
                              },
                            ])
                          }
                        >
                          + Inserir peça manual
                        </button>
                      </div>
                      <div className="budget-evaluation-picker">
                        <button type="button" onClick={() => setBudgetEvaluationPickerOpen((open) => !open)}>
                          {budgetEvaluationPickerOpen ? "Fechar itens da avaliação" : "+ Incluir item da avaliação"}
                        </button>
                        <small>Adicione ao orçamento qualquer item que já aparece na avaliação, inclusive um que tenha sido retirado antes.</small>
                        {budgetEvaluationPickerOpen && <div className="budget-evaluation-options">{evaluationBudgetItems.map((entry) => {
                          const alreadyInBudget = parts.some((part: any) => evaluationIndexForPart(part) === entry.index || String(part.item ?? "").trim().toLocaleUpperCase("pt-BR") === entry.name.trim().toLocaleUpperCase("pt-BR"));
                          return <div className={alreadyInBudget ? "included" : ""} key={entry.index}><span><b>{entry.name}</b><small>{entry.exclusion ? `Retirado antes: ${entry.exclusion}` : entry.note || (entry.state ? "Item avaliado" : "Não avaliado")}</small></span><button type="button" disabled={alreadyInBudget} onClick={() => {
                            const nextQuoteItems = { ...quoteItems, [entry.index]: true }, nextQuoteExclusions = { ...quoteExclusions };
                            delete nextQuoteExclusions[entry.index];
                            setParts((current: any[]) => [...current, { item: titleCase(entry.name), brand: "", supplier: "", code: "", qty: 1, cost: 0, margin: 0, saleOverride: null, manual: false, evaluationIndex: entry.index }]);
                            setQuoteItems(nextQuoteItems);
                            setQuoteExclusions(nextQuoteExclusions);
                            persistEvaluationBudgetSelection(nextQuoteItems, nextQuoteExclusions);
                          }}>{alreadyInBudget ? "Já incluído" : "Incluir"}</button></div>;
                        })}</div>}
                      </div>
                      <div className="budget-field-legend">
                        <span className="description-swatch">
                          Descrição da peça
                        </span>
                        <span className="entry-swatch">
                          Campos para preencher
                        </span>
                      </div>
                      {tireParts.length > 0 && (
                        <div className="tire-payment-panel">
                          <span>
                            <b>Forma de pagamento dos pneus</b>
                            <small>
                              No parcelado, o sistema acrescenta automaticamente
                              10% somente ao valor dos pneus.
                            </small>
                          </span>
                          <div>
                            <button
                              type="button"
                              className={
                                tirePaymentMode === "cash" ? "active" : ""
                              }
                              onClick={() =>
                                setParts(
                                  parts.map((part: any) =>
                                    isTirePart(part)
                                      ? { ...part, tirePayment: "cash" }
                                      : part,
                                  ),
                                )
                              }
                            >
                              À vista
                            </button>
                            <button
                              type="button"
                              className={
                                tirePaymentMode === "installment"
                                  ? "active"
                                  : ""
                              }
                              onClick={() =>
                                setParts(
                                  parts.map((part: any) =>
                                    isTirePart(part)
                                      ? { ...part, tirePayment: "installment" }
                                      : part,
                                  ),
                                )
                              }
                            >
                              Parcelado (+10%)
                            </button>
                          </div>
                        </div>
                      )}
                      <div className="parts">
                        <div className="phead">
                          <span>Item / Marca</span>
                          <span>Qtd.</span>
                          <span>Fornecedor / Código</span>
                          <span>Custo</span>
                          <span>Margem</span>
                          <span>Venda unit.</span>
                          <span>Total</span>
                          <span>Ações</span>
                        </div>
                        {parts.map((p, i) => (
                          <div className="prow" key={i}>
                            <label>
                              <input
                                value={p.item}
                                name={`budget-item-${activeAppointment?.id ?? "novo"}-${i}`}
                                autoComplete="off"
                                data-form-type="other"
                                onChange={(e) => {
                                  const a = [...parts];
                                  a[i].item = titleCase(e.target.value);
                                  setParts(a);
                                }}
                              />
                              <input
                                value={p.brand}
                                placeholder="Marca"
                                name={`budget-brand-${activeAppointment?.id ?? "novo"}-${i}`}
                                autoComplete="off"
                                data-form-type="other"
                                data-lpignore="true"
                                onChange={(e) => {
                                  const a = [...parts];
                                  a[i].brand = titleCase(e.target.value);
                                  setParts(a);
                                }}
                              />
                            </label>
                            <input
                              type="number"
                              min="0"
                              step="1"
                              inputMode="numeric"
                              placeholder="0"
                              aria-label={`Quantidade de ${p.item || "peça"}`}
                              name={`budget-quantity-${activeAppointment?.id ?? "novo"}-${i}`}
                              autoComplete="off"
                              data-form-type="other"
                              value={p.qty || ""}
                              onChange={(e) => {
                                const a = [...parts];
                                a[i].qty = +e.target.value;
                                setParts(a);
                              }}
                            />
                            <label>
                              <input
                                value={p.supplier}
                                placeholder="Fornecedor"
                                name={`budget-supplier-${activeAppointment?.id ?? "novo"}-${i}`}
                                autoComplete="off"
                                data-form-type="other"
                                data-lpignore="true"
                                onChange={(e) => {
                                  const a = [...parts];
                                  a[i].supplier = titleCase(e.target.value);
                                  setParts(a);
                                }}
                              />
                              <input
                                value={p.code}
                                placeholder="Código"
                                name={`budget-code-${activeAppointment?.id ?? "novo"}-${i}`}
                                autoComplete="off"
                                data-form-type="other"
                                data-lpignore="true"
                                onChange={(e) => {
                                  const a = [...parts];
                                  a[i].code =
                                    e.target.value.toLocaleUpperCase("pt-BR");
                                  setParts(a);
                                }}
                              />
                            </label>
                            <input
                              type="number"
                              className=""
                              min="0"
                              step="0.01"
                              inputMode="decimal"
                              placeholder="0,00"
                              aria-label={`Custo de ${p.item || "peça"} em reais`}
                              name={`budget-cost-${activeAppointment?.id ?? "novo"}-${i}`}
                              autoComplete="off"
                              data-form-type="other"
                              data-lpignore="true"
                              value={p.cost || ""}
                              onChange={(e) => {
                                const a = [...parts];
                                a[i].cost = +e.target.value;
                                setParts(a);
                              }}
                            />
                            <label>
                              <input
                                type="number"
                                className=""
                                min="0"
                                step="1"
                                inputMode="numeric"
                                placeholder="0"
                                aria-label={`Margem de ${p.item || "peça"} em porcentagem`}
                                name={`budget-margin-${activeAppointment?.id ?? "novo"}-${i}`}
                                autoComplete="off"
                                data-form-type="other"
                                data-lpignore="true"
                                value={p.margin || ""}
                                onChange={(e) => {
                                  const a = [...parts];
                                  a[i].margin = Math.max(
                                    0,
                                    Math.trunc(Number(e.target.value)),
                                  );
                                  a[i].saleOverride = null;
                                  setParts(a);
                                }}
                              />
                              %
                            </label>
                            <label className="sale-field">
                              <input
                                type="number"
                                min="0"
                                step="0.01"
                                inputMode="decimal"
                                placeholder="0,00"
                                aria-label={`Venda unitária de ${p.item || "peça"} em reais`}
                                name={`budget-sale-${activeAppointment?.id ?? "novo"}-${i}`}
                                autoComplete="off"
                                data-form-type="other"
                                value={cashSaleOf(p, roundStep) || ""}
                                onChange={(e) => {
                                  const a = [...parts];
                                  const value = +e.target.value;
                                  a[i].saleOverride = value;
                                  a[i].margin =
                                    a[i].cost > 0
                                      ? Math.round(
                                          (value / a[i].cost - 1) * 100,
                                        )
                                      : 0;
                                  setParts(a);
                                }}
                              />
                              <button
                                type="button"
                                title="Voltar ao cálculo automático"
                                onClick={() => {
                                  const a = [...parts];
                                  a[i].saleOverride = null;
                                  setParts(a);
                                }}
                              >
                                Auto
                              </button>
                              {isTirePart(p) && (
                                <small className="tire-price-preview">
                                  À vista: {brl(cashSaleOf(p, roundStep))}
                                  <br />
                                  Parcelado:{" "}
                                  {brl(tireInstallmentSaleOf(p, roundStep))}
                                </small>
                              )}
                            </label>
                            <b>{brl(p.qty * saleOf(p, roundStep))}</b>
                            <button
                              className="trash"
                              aria-label={`Excluir ${p.item || "peça"}`}
                              title="Excluir peça"
                              onClick={() => {
                                const evaluationIndex = evaluationIndexForPart(p);
                                if (evaluationIndex) {
                                  const observation = prompt(
                                    `Por que ${p.item || "esta peça"} não entrará no orçamento?`,
                                    quoteExclusions[evaluationIndex] || "Cliente não irá fazer a troca no momento.",
                                  );
                                  if (observation === null) return;
                                  if (!observation.trim()) {
                                    alert("Informe a observação antes de retirar o item do orçamento.");
                                    return;
                                  }
                                  const nextQuoteExclusions = { ...quoteExclusions, [evaluationIndex]: observation.trim() };
                                  const nextParts = parts.filter((_, j) => j !== i);
                                  setQuoteExclusions(nextQuoteExclusions);
                                  persistEvaluationBudgetSelection(quoteItems, nextQuoteExclusions);
                                  setParts(nextParts);
                                  persistBudgetParts(nextParts);
                                  return;
                                }
                                if (confirm(`Excluir ${p.item || "esta peça"} do orçamento?`)) {
                                  const nextParts = parts.filter((_, j) => j !== i);
                                  setParts(nextParts);
                                  persistBudgetParts(nextParts);
                                }
                              }}
                            >
                              🗑
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </Collapse>
                  <Collapse
                    title="⌘ Serviços e mão de obra"
                    subtitle="Toque para abrir, selecionar ou fechar"
                    open={servicesOpen}
                    set={() => setServicesOpen(!servicesOpen)}
                  >
                    <div className="card bare">
                      <div className="sectiontitle">
                        <Title
                          a="Serviços e mão de obra"
                          b="Selecione e informe a quantidade e o valor unitário."
                        />
                      </div>
                      <div className="budget-field-legend">
                        <span className="description-swatch">
                          Descrição do serviço
                        </span>
                        <span className="entry-swatch">
                          Campos para preencher
                        </span>
                      </div>
                      <style>{`
                        /* Cada serviço ocupa uma linha inteira: evita que os
                           campos de quantidade e valor invadam o cartão ao lado. */
                        .servicegrid{display:grid!important;grid-template-columns:1fr!important;gap:12px!important}
                        .service-group{display:block!important;width:100%!important;min-width:0!important;margin:0!important;padding:10px!important;box-sizing:border-box!important;border:1px solid #d8e1eb!important;border-radius:10px!important;background:#f9fbfd!important}
                        .service-group-heading{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:12px!important;margin:0 0 9px!important}
                        .service-group-heading h3{min-width:0!important;margin:0!important}
                        .service-row{position:relative!important;display:block!important;min-height:64px!important;width:100%!important;min-width:0!important;box-sizing:border-box!important;margin:7px 0!important;padding:10px!important;border:1px solid #d6e0ea!important;border-radius:8px!important;background:#fff!important;overflow:hidden!important}
                        .service-row>span{position:absolute!important;top:50%!important;left:48px!important;right:auto!important;width:470px!important;transform:translateY(-50%)!important;min-width:0!important;overflow-wrap:anywhere!important;font-weight:800!important}
                        .service-row>input{position:absolute!important;top:50%!important;left:10px!important;width:21px!important;height:21px!important;margin:0!important;transform:translateY(-50%)!important}
                        .service-courtesy-toggle{position:absolute!important;top:10px!important;left:535px!important;width:150px!important;box-sizing:border-box!important;display:flex!important;align-items:center!important;gap:5px!important;margin:0!important;padding:8px!important;border:1px solid #dbe4ed!important;border-radius:7px!important;white-space:nowrap!important;background:#fff!important}
                        .service-courtesy-toggle input{width:18px!important;height:18px!important;margin:0!important}
                        .service-entry-fields{position:absolute!important;top:15px!important;left:705px!important;width:290px!important;display:grid!important;grid-template-columns:78px minmax(0,1fr)!important;gap:30px!important;min-width:0!important}
                        .service-entry-fields label{display:grid!important;grid-template-columns:auto minmax(0,1fr)!important;align-items:center!important;column-gap:12px!important;min-width:0!important;margin:0!important}
                        .service-entry-fields small{margin:0!important;font-size:11px!important;white-space:nowrap!important}
                        .service-entry-fields input{width:100%!important;min-width:0!important;height:34px!important;box-sizing:border-box!important;font-size:14px!important;text-align:center!important}
                        .service-entry-fields .qty{min-width:64px!important;padding:6px 8px!important}
                        .service-entry-fields .service-value{min-width:145px!important;padding:6px 10px!important}
                        .service-row>b{position:absolute!important;top:50%!important;left:1075px!important;min-width:0!important;transform:translateY(-50%)!important;color:#d71920!important;font-size:12px!important;white-space:nowrap!important}
                        @media(max-width:1200px){.service-row>span{width:370px!important}.service-courtesy-toggle{left:430px!important}.service-entry-fields{left:600px!important;width:250px!important;grid-template-columns:65px minmax(0,1fr)!important;gap:12px!important}.service-entry-fields .service-value{min-width:125px!important}.service-row>b{left:880px!important}}
                        @media(max-width:900px){.service-row{display:grid!important;grid-template-columns:26px minmax(0,1fr)!important;min-height:0!important;gap:10px!important}.service-row>input,.service-row>span,.service-courtesy-toggle,.service-entry-fields,.service-row>b{position:static!important;transform:none!important;width:auto!important}.service-row>input{grid-column:1!important;grid-row:1!important}.service-row>span{grid-column:2!important;grid-row:1!important}.service-courtesy-toggle{grid-column:2!important;grid-row:2!important;justify-self:start!important}.service-entry-fields{grid-column:2!important;grid-row:3!important}.service-row>b{grid-column:2!important;grid-row:4!important;justify-self:start!important}}
                        @media(max-width:700px){.service-group{padding:8px!important}.service-row{grid-template-columns:28px minmax(0,1fr)!important;gap:10px!important;padding:12px!important}.service-row>span{line-height:1.25!important}.service-courtesy-toggle{padding:8px 10px!important}.service-entry-fields{display:grid!important;grid-template-columns:minmax(0,1fr) minmax(0,1fr)!important;gap:12px!important;width:100%!important}.service-entry-fields label{display:grid!important;grid-template-columns:1fr!important;gap:5px!important;align-items:stretch!important}.service-entry-fields small{font-size:11px!important;white-space:normal!important}.service-entry-fields input,.service-entry-fields .qty,.service-entry-fields .service-value{width:100%!important;min-width:0!important;height:42px!important;box-sizing:border-box!important;margin:0!important;text-align:center!important}.service-row>b{margin-top:2px!important;font-size:13px!important}}
                      `}</style>
                      <div className="servicegrid">
                        {SERVICE_GROUPS.map((group) => (
                          <section className="service-group" key={group.title}>
                            <div
                              className="service-group-heading"
                              style={{ gridColumn: "1 / -1" }}
                            >
                              <h3>{group.title}</h3>
                              {(group.title === "5. Gabaritagem" ||
                                group.title === "6. Mão de obra geral") && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setManualServices([
                                      ...manualServices,
                                      {
                                        name: "",
                                        qty: 1,
                                        value: 0,
                                        category:
                                          group.title === "5. Gabaritagem"
                                            ? "gabaritagem"
                                            : "labor",
                                      },
                                    ])
                                  }
                                >
                                  + Adicionar serviço
                                </button>
                              )}
                            </div>
                            {group.indexes.map((i) => {
                              const x = SERVICES[i],
                                complimentary = serviceIsComplimentary(
                                  i,
                                  serviceCourtesy,
                                );
                              return (
                                <div
                                  className={
                                    "service-row " +
                                    (selectedServices.includes(i)
                                      ? "selected"
                                      : "") +
                                    (selectedServices.includes(i) &&
                                    (activeAppointment?.status === "servico" ||
                                      activeAppointment?.budget
                                        ?.processStatus === "Finalizado")
                                      ? " approved"
                                      : "")
                                  }
                                  key={x[0]}
                                >
                                  <input
                                    type="checkbox"
                                    aria-label={`Selecionar ${x[0]}`}
                                    checked={selectedServices.includes(i)}
                                    onChange={() => {
                                      const selecting =
                                        !selectedServices.includes(i);
                                      setSelectedServices(
                                        selecting
                                          ? [...selectedServices, i]
                                          : selectedServices.filter(
                                              (v) => v !== i,
                                            ),
                                      );
                                      if (selecting && !serviceQty[i])
                                        setServiceQty({
                                          ...serviceQty,
                                          [i]: 1,
                                        });
                                    }}
                                  />
                                  <span>
                                    {x[0]}
                                    {selectedServices.includes(i) &&
                                      (activeAppointment?.status ===
                                        "servico" ||
                                        activeAppointment?.budget
                                          ?.processStatus === "Finalizado") && (
                                        <small className="approved-service-badge">
                                          ✓ Aprovado
                                        </small>
                                      )}
                                  </span>
                                  <label className="service-courtesy-toggle">
                                    <input
                                      type="checkbox"
                                      checked={complimentary}
                                      disabled={serviceIsCourtesy(i)}
                                      onChange={(event) => {
                                        const nextCourtesy = { ...serviceCourtesy };
                                        if (event.target.checked) nextCourtesy[i] = true;
                                        else delete nextCourtesy[i];
                                        setServiceCourtesy(nextCourtesy);
                                        if (event.target.checked)
                                          setServicePrices((current) => ({
                                            ...current,
                                            [i]: 0,
                                          }));
                                        else
                                          setServicePrices((current) => {
                                            const next = { ...current };
                                            delete next[i];
                                            return next;
                                          });
                                      }}
                                    />
                                    Cortesia
                                  </label>
                                  <div className="service-entry-fields">
                                    <label>
                                      <small>Qtd.</small>
                                      <input
                                        className="qty"
                                        type="number"
                                        min="1"
                                        inputMode="numeric"
                                        value={serviceQty[i] ?? ""}
                                        onChange={(e) => {
                                          const next = { ...serviceQty };
                                          if (e.target.value === "")
                                            delete next[i];
                                          else next[i] = +e.target.value;
                                          setServiceQty(next);
                                        }}
                                      />
                                    </label>
                                    {!complimentary && (
                                      <label>
                                        <small>Valor unitário R$</small>
                                        <input
                                          className="service-value"
                                          type="text"
                                          inputMode="decimal"
                                          value={
                                            serviceValueDrafts[
                                              `service-${i}`
                                            ] ??
                                            decimalValue(
                                              servicePrice(i, servicePrices),
                                            )
                                          }
                                          placeholder="0,00"
                                          onFocus={(event) => {
                                            setServiceValueDrafts(
                                              (current) => ({
                                                ...current,
                                                [`service-${i}`]: decimalValue(
                                                  servicePrice(
                                                    i,
                                                    servicePrices,
                                                  ),
                                                ),
                                              }),
                                            );
                                            event.currentTarget.select();
                                          }}
                                          onChange={(e) => {
                                            const typed = e.target.value;
                                            setServiceValueDrafts(
                                              (current) => ({
                                                ...current,
                                                [`service-${i}`]: typed,
                                              }),
                                            );
                                            const next = { ...servicePrices };
                                            next[i] = parseDecimalValue(typed);
                                            setServicePrices(next);
                                          }}
                                          onBlur={() =>
                                            setServiceValueDrafts((current) => {
                                              const next = { ...current };
                                              delete next[`service-${i}`];
                                              return next;
                                            })
                                          }
                                        />
                                      </label>
                                    )}
                                  </div>
                                  <b>
                                    {complimentary
                                      ? "Cortesia"
                                      : `${brl(servicePrice(i, servicePrices, serviceCourtesy))}/ un.`}
                                  </b>
                                </div>
                              );
                            })}
                            {group.title === "5. Gabaritagem" && (
                              <div className="manualservices gabaritagem-manual-services">
                                {manualServices
                                .map((x, i) => ({ x, i }))
                                .filter(({ x }) =>
                                  isGabaritagemManualService(x),
                                )
                                .map(({ x, i }) => (
                                  <div
                                    className="manual-service-in-category"
                                    key={`gabaritagem-${i}`}
                                  >
                                    <input
                                      placeholder="Nome do serviço de gabaritagem"
                                      value={x.name}
                                      onChange={(e) => {
                                        const a = [...manualServices];
                                        a[i] = {
                                          ...a[i],
                                          name: e.target.value,
                                          category: "gabaritagem",
                                        };
                                        setManualServices(a);
                                      }}
                                    />
                                    <label>
                                      Qtd.
                                      <input
                                        type="number"
                                        min="1"
                                        value={x.qty || ""}
                                        onChange={(e) => {
                                          const a = [...manualServices];
                                          a[i] = {
                                            ...a[i],
                                            qty: +e.target.value,
                                            category: "gabaritagem",
                                          };
                                          setManualServices(a);
                                        }}
                                      />
                                    </label>
                                    <label>
                                      Valor unitário R$
                                      <input
                                        type="text"
                                        inputMode="decimal"
                                        value={
                                          serviceValueDrafts[`manual-${i}`] ??
                                          decimalValue(x.value)
                                        }
                                        onFocus={(event) => {
                                          setServiceValueDrafts((current) => ({
                                            ...current,
                                            [`manual-${i}`]: decimalValue(
                                              x.value,
                                            ),
                                          }));
                                          event.currentTarget.select();
                                        }}
                                        onChange={(e) => {
                                          const typed = e.target.value;
                                          setServiceValueDrafts((current) => ({
                                            ...current,
                                            [`manual-${i}`]: typed,
                                          }));
                                          const a = [...manualServices];
                                          a[i] = {
                                            ...a[i],
                                            value: parseDecimalValue(typed),
                                            category: "gabaritagem",
                                          };
                                          setManualServices(a);
                                        }}
                                        onBlur={() =>
                                          setServiceValueDrafts((current) => {
                                            const next = { ...current };
                                            delete next[`manual-${i}`];
                                            return next;
                                          })
                                        }
                                      />
                                    </label>
                                    <b>{brl(x.qty * x.value)}</b>
                                    <button
                                      type="button"
                                      className="manual-service-delete"
                                      aria-label={`Excluir serviço ${x.name || "sem nome"}`}
                                      title="Excluir este serviço"
                                      onClick={() => {
                                        if (
                                          confirm(
                                            `Excluir o serviço “${x.name || "sem nome"}”?`,
                                          )
                                        ) {
                                          setManualServices((current) =>
                                            current.filter(
                                              (_: any, index: number) =>
                                                index !== i,
                                            ),
                                          );
                                          setServiceValueDrafts({});
                                        }
                                      }}
                                    >
                                      🗑
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </section>
                        ))}
                      </div>
                      <div className="manualservices">
                        <div className="service-group-heading" style={{ gridColumn: "1 / -1" }}>
                          <h3>6. Mão de obra geral — serviços manuais</h3>
                          <button
                            type="button"
                            onClick={() =>
                              setManualServices([
                                ...manualServices,
                                { name: "", qty: 1, value: 0, category: "labor" },
                              ])
                            }
                          >
                            + Inserir serviço
                          </button>
                        </div>
                        {manualServices
                          .map((x, i) => ({ x, i }))
                          .filter(({ x }) => !isGabaritagemManualService(x))
                          .map(({ x, i }) => (
                          <div key={i}>
                            <input
                              placeholder="Nome do serviço"
                              value={x.name}
                              onChange={(e) => {
                                const a = [...manualServices];
                                a[i].name = e.target.value;
                                setManualServices(a);
                              }}
                            />
                            <label>
                              Qtd.
                              <input
                                type="number"
                                min="1"
                                value={x.qty || ""}
                                onChange={(e) => {
                                  const a = [...manualServices];
                                  a[i].qty = +e.target.value;
                                  setManualServices(a);
                                }}
                              />
                            </label>
                            <label>
                              Valor unitário R$
                              <input
                                type="text"
                                inputMode="decimal"
                                value={
                                  serviceValueDrafts[`manual-${i}`] ??
                                  decimalValue(x.value)
                                }
                                onFocus={(event) => {
                                  setServiceValueDrafts((current) => ({
                                    ...current,
                                    [`manual-${i}`]: decimalValue(x.value),
                                  }));
                                  event.currentTarget.select();
                                }}
                                onChange={(e) => {
                                  const typed = e.target.value;
                                  setServiceValueDrafts((current) => ({
                                    ...current,
                                    [`manual-${i}`]: typed,
                                  }));
                                  const a = [...manualServices];
                                  a[i].value = parseDecimalValue(typed);
                                  setManualServices(a);
                                }}
                                onBlur={() =>
                                  setServiceValueDrafts((current) => {
                                    const next = { ...current };
                                    delete next[`manual-${i}`];
                                    return next;
                                  })
                                }
                              />
                            </label>
                            <b>{brl(x.qty * x.value)}</b>
                            <button
                              type="button"
                              className="manual-service-delete"
                              aria-label={`Excluir serviço ${x.name || "sem nome"}`}
                              title="Excluir este serviço"
                              onClick={() => {
                                if (
                                  confirm(
                                    `Excluir o serviço “${x.name || "sem nome"}”?`,
                                  )
                                ) {
                                  setManualServices((current) =>
                                    current.filter(
                                      (_: any, index: number) => index !== i,
                                    ),
                                  );
                                  setServiceValueDrafts({});
                                }
                              }}
                            >
                              🗑
                            </button>
                          </div>
                          ))}
                      </div>
                    </div>
                  </Collapse>
                  <div className="card patio-notes-field">
                    <label>
                      <b>Observações para o pátio (opcional)</b>
                      <span>
                        Informe orientações adicionais para a execução do
                        serviço.
                      </span>
                      <textarea
                        value={patioNotes}
                        onChange={(e) => setPatioNotes(e.target.value)}
                        placeholder="Ex.: guardar as peças substituídas, conferir ruído após o teste..."
                      />
                    </label>
                  </div>
                  <div className="totals">
                    <span>
                      Peças <b>{brl(pieces)}</b>
                    </span>
                    <span>
                      Serviços <b>{brl(serviceTotal)}</b>
                    </span>
                    {tireParts.length > 0 && (
                      <span className="tire-total-comparison">
                        Pneus: total à vista <b>{brl(totalCash)}</b> · total
                        parcelado <b>{brl(totalInstallment)}</b>
                      </span>
                    )}
                    <strong>
                      Total <em>{brl(total)}</em>
                    </strong>
                  </div>
                  <div className="manual-quote-print">
                    <span>
                      <b>Cotação manual</b>
                      <small>
                        Imprima as peças e a mão de obra para preencher valores, fornecedor e código à mão.
                      </small>
                    </span>
                    <button type="button" onClick={printManualQuoteWorksheet}>
                      🖨 Imprimir folha para cotação
                    </button>
                  </div>
                  <style>{`.budget-evaluation-picker{margin:0 0 12px;padding:11px 12px;border:1px solid #b9cde5;border-radius:9px;background:#f4f8fd}.budget-evaluation-picker>button{border:0;border-radius:7px;padding:8px 10px;background:#172b44;color:#fff;font-weight:900;cursor:pointer}.budget-evaluation-picker>small{margin-left:10px;color:#526274;font-size:11px}.budget-evaluation-options{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;max-height:290px;overflow:auto;margin-top:10px}.budget-evaluation-options>div{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px;border:1px solid #d5e0eb;border-radius:7px;background:#fff}.budget-evaluation-options>div.included{background:#edf8f0;border-color:#a9d7b7}.budget-evaluation-options span{display:grid;gap:3px;min-width:0}.budget-evaluation-options b{font-size:12px}.budget-evaluation-options small{overflow-wrap:anywhere;color:#607085;font-size:10px}.budget-evaluation-options button{flex:0 0 auto;border:1px solid #7c95ae;border-radius:6px;padding:6px 8px;background:#fff;color:#172b44;font-size:11px;font-weight:900;cursor:pointer}.budget-evaluation-options button:disabled{opacity:.65;cursor:default}.manual-quote-print{display:flex;align-items:center;justify-content:space-between;gap:14px;margin:14px 0;padding:12px 14px;border:1px solid #b9cde5;border-radius:10px;background:#f4f8fd}.manual-quote-print span{display:grid;gap:3px}.manual-quote-print b{color:#172b44;font-size:13px}.manual-quote-print small{color:#526274;font-size:11px}.manual-quote-print button{border:0;border-radius:8px;padding:10px 12px;background:#172b44;color:#fff;font-size:12px;font-weight:900;white-space:nowrap;cursor:pointer}.app.dark .manual-quote-print{background:#172231;border-color:#40536a}.app.dark .manual-quote-print b{color:#fff}@media(max-width:650px){.budget-evaluation-options{grid-template-columns:1fr}.budget-evaluation-picker>small{display:block;margin:8px 0 0}.manual-quote-print{align-items:stretch;flex-direction:column}.manual-quote-print button{width:100%}}`}</style>
                  <style>{`.quote-excluded-note{grid-column:2/-1;color:#8a6200!important;font-size:10px!important;font-weight:800}`}</style>
                  <Actions
                    back={() => {
                      if (activeAppointment) {
                        const reopened: Appt = {
                          ...activeAppointment,
                          status: "agendado",
                          _updatedAt: Date.now(),
                        };
                        DISPLAY_APPT = reopened;
                        setActiveAppointment(reopened);
                        setAppointments((list) =>
                          list.map((a) =>
                            a.id === reopened.id ? reopened : a,
                          ),
                        );
                      }
                      go("avaliacao");
                    }}
                    next={() => {
                      if (!reviewParts.length && !reviewServices.length) {
                        alert(
                          "Inclua ao menos uma peça ou serviço antes de gerar o orçamento.",
                        );
                        return;
                      }
                      setBudgetReviewChecks({});
                      setBudgetReviewCopied(false);
                      setBudgetReviewOpen(true);
                    }}
                    b="Voltar à avaliação"
                    n="Conferir e gerar orçamento"
                  />
                  {budgetReviewOpen && (
                    <div className="backdrop" role="dialog" aria-modal="true">
                      <div className="modal budget-review-modal">
                        <div>
                          <span>
                            <h2>Conferência interna</h2>
                            <p>
                              Confira as quantidades antes de gerar o orçamento
                              do cliente.
                            </p>
                          </span>
                          <button
                            type="button"
                            onClick={() => setBudgetReviewOpen(false)}
                            aria-label="Fechar conferência"
                          >
                            ×
                          </button>
                        </div>
                        <div className="budget-review-client">
                          <span>
                            <b>{activeAppointment?.client}</b>
                            <small>
                              {activeAppointment?.vehicle || "Veículo não informado"}
                              {activeAppointment?.plate
                                ? ` · ${activeAppointment.plate}`
                                : ""}
                            </small>
                          </span>
                          <strong>
                            {quantityValue(totalPartQuantity)} peça(s)
                          </strong>
                        </div>
                        <div className="budget-review-heading">
                          <b>Peças para conferir</b>
                          <small>
                            Marque cada linha depois de conferir a quantidade.
                          </small>
                        </div>
                        <section className="budget-review-list">
                          {reviewParts.length ? (
                            reviewParts.map(({ part, index }: any) => (
                              <label
                                className={
                                  budgetReviewChecks[index] ? "checked" : ""
                                }
                                key={`${index}-${part.item}`}
                              >
                                <input
                                  type="checkbox"
                                  checked={!!budgetReviewChecks[index]}
                                  onChange={(event) =>
                                    setBudgetReviewChecks({
                                      ...budgetReviewChecks,
                                      [index]: event.target.checked,
                                    })
                                  }
                                />
                                <strong>
                                  {quantityValue(Number(part.qty) || 0)}x
                                </strong>
                                <span>
                                  <b>{part.item}</b>
                                  <small>
                                    {[
                                      part.brand,
                                      part.supplier,
                                      part.code,
                                    ]
                                      .filter(Boolean)
                                      .join(" · ") || "Sem detalhes adicionais"}
                                  </small>
                                </span>
                              </label>
                            ))
                          ) : (
                            <p className="budget-review-empty">
                              Nenhuma peça incluída. Confira os serviços abaixo.
                            </p>
                          )}
                        </section>
                        {reviewServices.length > 0 && (
                          <div className="budget-review-services">
                            <b>Serviços incluídos</b>
                            {reviewServices.map((service: string, index: number) => (
                              <span key={`${index}-${service}`}>
                                {service.replace(/^☐\s*/, "")}
                              </span>
                            ))}
                          </div>
                        )}
                        <div className="budget-review-progress">
                          <b>
                            {reviewParts.filter(({ index }: any) =>
                              budgetReviewChecks[index],
                            ).length}
                            /{reviewParts.length} peças conferidas
                          </b>
                          <small>
                            O orçamento será liberado quando todas estiverem
                            marcadas.
                          </small>
                        </div>
                        <footer>
                          <button
                            type="button"
                            onClick={() => setBudgetReviewOpen(false)}
                          >
                            Voltar e corrigir
                          </button>
                          <button
                            type="button"
                            className="wa budget-review-copy"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(
                                  internalReviewMessage,
                                );
                                setBudgetReviewCopied(true);
                              } catch {
                                alert(
                                  "Não foi possível copiar automaticamente. Tente novamente pelo navegador.",
                                );
                              }
                            }}
                          >
                            {budgetReviewCopied
                              ? "Lista copiada ✓"
                              : "Copiar para WhatsApp"}
                          </button>
                          <button
                            type="button"
                            className="primary"
                            disabled={!allReviewPartsChecked}
                            onClick={() => {
                              if (!activeAppointment || !allReviewPartsChecked)
                                return;
                              const now = new Date().toISOString(),
                                internalReview: InternalBudgetReview = {
                                  signature: budgetReviewSignature,
                                  totalQuantity: totalPartQuantity,
                                  checkedItems: reviewParts.map(
                                    ({ part }: any) =>
                                      `${quantityValue(Number(part.qty) || 0)}x ${part.item}`,
                                  ),
                                  confirmedAt: now,
                                  confirmedBy: user.displayName,
                                },
                                budget: BudgetState = {
                                  parts,
                                  selectedServices,
                                  serviceQty,
                                  servicePrices,
                                  serviceCourtesy,
                                  manualServices,
                                  proposalPaymentOptions,
                                  patioNotes,
                                  exclusions: budgetExclusions,
                                  processStatus,
                                  internalReview,
                                },
                                updated: Appt = {
                                  ...activeAppointment,
                                  budget,
                                  budgetEditedBy: user.displayName,
                                  budgetEditedAt: now,
                                  lastEditedBy: user.displayName,
                                  lastEditedAt: now,
                                  _updatedAt: Date.now(),
                                };
                              syncBlockedUntil.current = Date.now() + 4000;
                              DISPLAY_APPT = updated;
                              setActiveAppointment(updated);
                              setAppointments((list) =>
                                list.map((appointment) =>
                                  appointment.id === updated.id
                                    ? updated
                                    : appointment,
                                ),
                              );
                              setSavedAt(
                                new Date().toLocaleTimeString("pt-BR", {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                }),
                              );
                              setBudgetReviewOpen(false);
                              setView("proposta");
                              scrollTo(0, 0);
                            }}
                          >
                            Salvar e gerar orçamento
                          </button>
                        </footer>
                      </div>
                    </div>
                  )}
                </>
              )}
              {view === "proposta" && (
                <>
                  <style>{`.propactions .edit-budget-action{background:#f2b705!important;border-color:#d59700!important;color:#172033!important;font-weight:950!important;box-shadow:0 2px 0 #b97800}.proposal-print-menu{position:relative;z-index:2}.proposal-print-menu summary{list-style:none;background:#1877c9;border:1px solid #0d5eaa;border-radius:8px;color:#fff;padding:11px 15px;font-weight:900;cursor:pointer;white-space:nowrap}.proposal-print-menu summary::-webkit-details-marker{display:none}.proposal-print-menu[open] summary{border-radius:8px 8px 0 0}.proposal-print-menu>div{position:absolute;left:0;top:100%;min-width:235px;background:#fff;border:1px solid #0d5eaa;border-radius:0 8px 8px 8px;box-shadow:0 8px 18px #17203333;padding:6px}.proposal-print-menu>div button{display:block!important;width:100%!important;text-align:left!important;margin:0!important;border:0!important;border-radius:5px!important;background:#fff!important;color:#172033!important;padding:10px!important;font-weight:800!important}.proposal-print-menu>div button:hover{background:#e9f4ff!important}.card-installment-choice,.card10-provider-choice{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px;width:100%;margin-top:4px;padding:9px 10px;border-radius:7px;background:#fff8dc;color:#5f4700;font-size:11px}.card-installment-choice label,.card10-provider-choice label{display:flex;align-items:center;gap:5px;font-weight:800}.card-installment-choice input,.card10-provider-choice input{width:15px;height:15px}.payment-card10{border-color:#d59700!important;background:#fff8dc!important}.payment-card10 b{color:#a53812!important}`}</style>
                  <div className="proposal printable">
                    <div className="prophead">
                      <DocLogo />
                      <span>
                        {new Date(
                          DISPLAY_APPT.date + "T12:00:00",
                        ).toLocaleDateString("pt-BR")}
                        <b>{DISPLAY_APPT.plate || "SEM PLACA"}</b>
                      </span>
                    </div>
                    <div className="client">
                      <span>
                        CLIENTE<b>{DISPLAY_APPT.client}</b>
                        <small>
                          {DISPLAY_APPT.phone || "WhatsApp não informado"}
                        </small>
                      </span>
                      <span>
                        VEÍCULO<b>{DISPLAY_APPT.vehicle || "Não informado"}</b>
                        <small>
                          {DISPLAY_APPT.km
                            ? DISPLAY_APPT.km + " km"
                            : "Km não informado"}
                        </small>
                      </span>
                    </div>
                    <h3>Peças</h3>
                    {parts.map((p, i) => (
                      <div className="line" key={i}>
                        <small>{p.qty}x</small>
                        <span>
                          <b>
                            {p.item} {p.brand}
                          </b>
                          <small>
                            Unitário
                            {isTirePart(p)
                              ? p.tirePayment === "installment"
                                ? " parcelado"
                                : " à vista"
                              : ""}
                            : {brl(saleOf(p, roundStep))}
                          </small>
                        </span>
                        <strong>{brl(p.qty * saleOf(p, roundStep))}</strong>
                      </div>
                    ))}
                    <h3>Serviços</h3>
                    {selectedServices.map((i) => (
                      <div className="line" key={i}>
                        <small>{serviceQty[i] ?? 0}x</small>
                        <span>
                          <b>{SERVICES[i][0]}</b>
                          <small>
                            Unitário:{" "}
                            {serviceIsComplimentary(i, serviceCourtesy)
                              ? "Cortesia"
                              : brl(servicePrice(i, servicePrices, serviceCourtesy))}
                          </small>
                        </span>
                        <strong>
                          {serviceIsComplimentary(i, serviceCourtesy)
                            ? "Cortesia"
                            : brl(
                                servicePrice(i, servicePrices, serviceCourtesy) *
                                  (serviceQty[i] ?? 0),
                              )}
                        </strong>
                      </div>
                    ))}
                    {manualServices
                      .filter((x) => x.name)
                      .map((x, i) => (
                        <div className="line" key={"m" + i}>
                          <small>{x.qty}x</small>
                          <span>
                            <b>{x.name}</b>
                            <small>Unitário: {brl(x.value)}</small>
                          </span>
                          <strong>{brl(x.qty * x.value)}</strong>
                        </div>
                      ))}
                    <div className="grand">
                      Total do orçamento <b>{brl(total)}</b>
                    </div>
                    <div className="payment-options no-print">
                      <strong>Formas de pagamento exibidas na proposta</strong>
                      <label>
                        <input
                          type="checkbox"
                          checked={proposalPaymentOptions.pix}
                          onChange={(e) =>
                            setProposalPaymentOptions({
                              ...proposalPaymentOptions,
                              pix: e.target.checked,
                            })
                          }
                        />
                        Pix com 5% de desconto
                      </label>
                      <span className="card-installment-choice">
                        <b>Cartão sem juros:</b>
                        {([2, 3, 4, 5] as const).map((installments) => {
                          const field = `card${installments}` as "card2" | "card3" | "card4" | "card5";
                          const checked = typeof proposalPaymentOptions[field] === "boolean"
                            ? !!proposalPaymentOptions[field]
                            : proposalPaymentOptions.card;
                          return <label key={field}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) => {
                                const next = { ...proposalPaymentOptions, [field]: e.target.checked };
                                const selected = ([2, 3, 4, 5] as const).some((count) => {
                                  const option = `card${count}` as "card2" | "card3" | "card4" | "card5";
                                  return option === field ? e.target.checked : (typeof next[option] === "boolean" ? !!next[option] : proposalPaymentOptions.card);
                                });
                                setProposalPaymentOptions({ ...next, card: selected });
                              }}
                            />
                            {installments}x
                          </label>;
                        })}
                      </span>
                      <label>
                        <input
                          type="checkbox"
                          checked={!!proposalPaymentOptions.card10}
                          onChange={(e) =>
                            setProposalPaymentOptions({
                              ...proposalPaymentOptions,
                              card10: e.target.checked,
                            })
                          }
                        />
                        Cartão em 10x com taxa
                      </label>
                      {proposalPaymentOptions.card10 && (
                        <span className="card10-provider-choice">
                          <b>Maquininha do 10x:</b>
                          <label><input type="radio" name="card10-provider" checked={card10Provider === "visa_master"} onChange={() => setProposalPaymentOptions({ ...proposalPaymentOptions, card10Provider: "visa_master" })}/> Visa / Master — 7,5%</label>
                          <label><input type="radio" name="card10-provider" checked={card10Provider === "cielo"} onChange={() => setProposalPaymentOptions({ ...proposalPaymentOptions, card10Provider: "cielo" })}/> Cielo — 8%</label>
                        </span>
                      )}
                      {!proposalPaymentOptions.pix &&
                        !hasCardInstallments &&
                        !proposalPaymentOptions.card10 && (
                          <small>Nenhuma forma de pagamento será enviada.</small>
                        )}
                    </div>
                    {(proposalPaymentOptions.pix ||
                      hasCardInstallments ||
                      proposalPaymentOptions.card10) && (
                      <div className="payments">
                        {proposalPaymentOptions.pix && (
                          <label>
                            Pix - 5% de desconto <b>{brl(pixTotal)}</b>
                            {tireParts.length > 0 && (
                              <small>
                                Desconto aplicado somente em peças e serviços.
                                Pneus permanecem sem desconto.
                              </small>
                            )}
                          </label>
                        )}
                        {cardInstallments.map((installments) => (
                          <label key={installments}>
                            Cartão - {installments}x sem juros
                            {tireParts.length > 0 && (
                              <small>Total parcelado: {brl(totalInstallment)}</small>
                            )}
                            <b>{installments}x de {brl((tireParts.length > 0 ? totalInstallment : total) / installments)}</b>
                          </label>
                        ))}
                        {proposalPaymentOptions.card10 && (
                          <label className="payment-card10">
                            Cartão em 10x — {card10ProviderLabel}
                            <small>Taxa aplicada: {card10ProviderRate}%.</small>
                            <b>10x de {brl(card10ProviderTotal / 10)}</b>
                            <small>Total no cartão: {brl(card10ProviderTotal)}</small>
                          </label>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="schedule-service-box">
                    <span>
                      <b>Cliente trará o veículo em outro dia?</b>
                      <small>
                        Agende o serviço mantendo esta avaliação e o orçamento.
                      </small>
                    </span>
                    <label>
                      Data do serviço
                      <input
                        type="date"
                        value={serviceScheduleDate}
                        onChange={(e) => setServiceScheduleDate(e.target.value)}
                      />
                    </label>
                    <label>
                      Horário
                      <input
                        type="time"
                        value={serviceScheduleTime}
                        onChange={(e) => setServiceScheduleTime(e.target.value)}
                      />
                    </label>
                    <button
                      className="schedule-service-button"
                      onClick={() => {
                        if (!activeAppointment) return;
                        if (!serviceScheduleDate || !serviceScheduleTime) {
                          alert("Informe a data e o horário do serviço.");
                          return;
                        }
                        const now = new Date().toISOString(),
                          // Só reaproveita uma agenda que seja realmente a
                          // cópia deste orçamento. Um vínculo antigo ou de
                          // outro orçamento deve criar uma nova agenda.
                          scheduledId =
                            linkedAgendaAppointment(
                              activeAppointment,
                              appointments,
                            )?.id ?? Date.now(),
                          budget: BudgetState = {
                            parts,
                            selectedServices,
                            serviceQty,
                            servicePrices,
                            serviceCourtesy,
                            manualServices,
                            proposalPaymentOptions,
                            patioNotes,
                            exclusions: budgetExclusions,
                            processStatus: "Em andamento",
                            internalReview:
                              activeAppointment.budget?.internalReview,
                          },
                          source: Appt = {
                            ...activeAppointment,
                            appointmentServiceType: appointmentTypeFromBudget(budget),
                            // O cliente já aprovou: o atendimento fica como
                            // serviço aprovado, mas não entra em andamento
                            // enquanto o veículo não chegar.
                            status: "servico",
                            budget,
                            serviceScheduled: true,
                            inProgress: false,
                            vehicleEnteredAt: undefined,
                            serviceScheduledFor: serviceScheduleDate,
                            serviceScheduledTime: serviceScheduleTime,
                            serviceAppointmentId: scheduledId,
                            budgetEditedBy: user.displayName,
                            budgetEditedAt: now,
                            lastEditedBy: user.displayName,
                            lastEditedAt: now,
                            _updatedAt: Date.now(),
                          },
                          scheduled: Appt = {
                            ...source,
                            id: scheduledId,
                            date: serviceScheduleDate,
                            time: serviceScheduleTime,
                            status: "servico",
                            // Esta é a cópia que vai para a Agenda. O registro
                            // original continua sendo o orçamento do WhatsApp.
                            quoteChannel: undefined,
                            serviceScheduled: true,
                            sourceAppointmentId: activeAppointment.id,
                            serviceAppointmentId: undefined,
                            inProgress: false,
                            vehicleEnteredAt: undefined,
                            startedAt: undefined,
                            conference: undefined,
                            scheduledBy: user.displayName,
                            createdAt: now,
                            internalNote:
                              "CLIENTE JÁ POSSUI ORÇAMENTO PRÉVIO, enviado pelo WhatsApp.",
                            lastEditedBy: user.displayName,
                            lastEditedAt: now,
                            _updatedAt: Date.now() + 1,
                          };
                        syncBlockedUntil.current = Date.now() + 4000;
                        DISPLAY_APPT = source;
                        setActiveAppointment(source);
                        setAppointments((list) => {
                          const exists = list.some((a) => a.id === scheduledId),
                            updated = list.map((a) =>
                              a.id === source.id
                                ? source
                                : a.id === scheduledId
                                  ? scheduled
                                  : a,
                            );
                          return exists ? updated : [...updated, scheduled];
                        });
                        setSavedAt(
                          new Date().toLocaleTimeString("pt-BR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          }),
                        );
                        alert(
                          `Serviço preparado para ${new Date(`${serviceScheduleDate}T12:00:00`).toLocaleDateString("pt-BR")}, às ${serviceScheduleTime}. Aguarde a confirmação de salvamento na agenda antes de fechar o sistema.`,
                        );
                        setView("agenda");
                        scrollTo(0, 0);
                      }}
                    >
                      Aprovar e agendar serviço
                    </button>
                  </div>
                  <div className="propactions">
                    {activeAppointment?.status === "servico" || activeAppointment?.budget?.processStatus === "Finalizado" ? (
                      <button className="edit-budget-action" onClick={() => { setApprovedPartsAdditionMode(true); setBudgetEditMode(true); setView("orcamento"); scrollTo(0, 0); }}>
                        + Incluir peças no orçamento aprovado
                      </button>
                    ) : (
                      <button className="edit-budget-action" onClick={() => { setApprovedPartsAdditionMode(false); setBudgetEditMode(true); setView("orcamento"); scrollTo(0, 0); }}>
                        ✎ Alterar orçamento
                      </button>
                    )}
                    <details className="proposal-print-menu">
                      <summary>🖨 Impressão</summary>
                      <div>
                        <button type="button" onClick={() => printStage("orcamento")}>
                          {activeAppointment?.status === "servico" ? "Orçamento aprovado — imprimir / salvar PDF" : "Orçamento — imprimir / salvar PDF"}
                        </button>
                        <button type="button" onClick={() => printNoValues("proposta")}>
                          Folha pátio — sem valores
                        </button>
                        <button type="button" onClick={printInvoicePreparation}>
                          Folha para emissão da nota
                        </button>
                        <button type="button" onClick={() => {
                          printStage("orcamento");
                          alert("Na tela de impressão, escolha ‘Salvar como PDF’. Depois, envie o arquivo pelo WhatsApp do cliente.");
                        }}>
                          Gerar orçamento em PDF para enviar ao cliente
                        </button>
                      </div>
                    </details>
                    <button
                      className="wa"
                      onClick={() => {
                        if (activeAppointment) {
                          const budget: BudgetState = {
                            parts,
                            selectedServices,
                            serviceQty,
                            servicePrices,
                            serviceCourtesy,
                            manualServices,
                            proposalPaymentOptions,
                            patioNotes,
                            exclusions: budgetExclusions,
                            processStatus: "Em andamento",
                            internalReview:
                              activeAppointment.budget?.internalReview,
                          };
                          const updated: Appt = {
                            ...activeAppointment,
                            status: "avaliou",
                            budget,
                            budgetEditedBy: user.displayName,
                            budgetEditedAt: new Date().toISOString(),
                            lastEditedBy: user.displayName,
                            lastEditedAt: new Date().toISOString(),
                            _updatedAt: Date.now(),
                          };
                          DISPLAY_APPT = updated;
                          setActiveAppointment(updated);
                          setAppointments((list) =>
                            list.map((a) =>
                              a.id === updated.id ? updated : a,
                            ),
                          );
                        }
                        setProcessStatus("Em andamento");
                        setSavedAt(
                          new Date().toLocaleTimeString("pt-BR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          }),
                        );
                        setConfirmationMessageFor(null);
                        setQuoteMessageFor(activeAppointment?.id ?? null);
                        setMessageAppointmentId(activeAppointment?.id ?? null);
                        setMessagePhone(activeAppointment?.phone ?? "");
                        setMessage(quote);
                      }}
                    >
                      Salvar e preparar mensagem
                    </button>
                    <button
                      onClick={async () => {
                        if (!activeAppointment) {
                          alert("Selecione um atendimento antes de enviar o orçamento.");
                          return;
                        }
                        const transferCode = encodeBudgetTransfer({
                          version: 1,
                          transferId: `${activeAppointment.id}-${Date.now()}`,
                          serviceDate: activeAppointment.date,
                          customerName: activeAppointment.client,
                          phone: activeAppointment.phone,
                          vehicle: activeAppointment.vehicle,
                          plate: activeAppointment.plate,
                          items: [
                            ...parts
                              .filter(
                                (part: any) =>
                                  String(part.item ?? "").trim() &&
                                  Number(part.qty) > 0,
                              )
                              .map((part: any) => ({
                                category: isTirePart(part) ? "tires" : "parts",
                                description: [part.item, part.brand]
                                  .filter(Boolean)
                                  .join(" • "),
                                quantity: Number(part.qty) || 1,
                                unitPrice: saleOf(part, roundStep),
                                unitCost: Number(part.cost) || 0,
                                supplierName: String(part.supplier ?? ""),
                              })),
                            ...selectedServices.map((index: number) => ({
                              category: SERVICE_GROUPS[4].indexes.includes(
                                index,
                              )
                                ? "gabaritagem"
                                : "labor",
                              description:
                                SERVICES[index]?.[0] ?? "Serviço",
                              quantity: Number(serviceQty[index]) || 1,
                              unitPrice: servicePrice(index, servicePrices),
                            })),
                            ...manualServices
                              .filter((service: any) => service.name?.trim())
                              .map((service: any) => ({
                                category: isGabaritagemManualService(service)
                                  ? "gabaritagem"
                                  : "labor",
                                description: service.name.trim(),
                                quantity: Number(service.qty) || 1,
                                unitPrice: Number(service.value) || 0,
                              })),
                          ],
                        });
                        try {
                          await navigator.clipboard.writeText(transferCode);
                          alert(
                            "Orçamento copiado. Vá para o Pós/OS e clique em ‘Importar orçamento’ e depois em ‘Colar orçamento’.",
                          );
                        } catch {
                          window.prompt(
                            "Copie este código e cole no sistema de OS:",
                            transferCode,
                          );
                        }
                      }}
                    >
                      Enviar para Pós/OS
                    </button>
                    <button
                      className="primary"
                      onClick={() => {
                        if (!activeAppointment) {
                          alert("Selecione um atendimento antes de aprovar o serviço.");
                          return;
                        }
                        const deliveryAnswer = window.prompt(
                          "Data prevista de entrega do veículo\n\nInforme no formato dd/mm/aaaa. Se ainda não houver previsão, deixe em branco e confirme.",
                          activeAppointment.serviceTimeDate
                            ? new Date(`${activeAppointment.serviceTimeDate}T12:00:00`).toLocaleDateString("pt-BR")
                            : "",
                        );
                        const deliveryDate = deliveryAnswer?.trim()
                          ? deliveryDateToIso(deliveryAnswer)
                          : "";
                        if (deliveryAnswer?.trim() && !deliveryDate) {
                          alert("Informe uma data válida no formato dd/mm/aaaa.");
                          return;
                        }
                        let deliveryNote = "";
                        if (deliveryDate && window.confirm("Deseja incluir uma observação junto da data de entrega na impressão?")) {
                          deliveryNote = String(
                            window.prompt(
                              "Observação da entrega\n\nEx.: Período da manhã, período da tarde ou entregar às 14:00.",
                              activeAppointment.deliveryNote || "",
                            ) ?? "",
                          ).trim();
                        }
                        const budget: BudgetState = {
                          parts,
                          selectedServices,
                          serviceQty,
                          servicePrices,
                          serviceCourtesy,
                          manualServices,
                          proposalPaymentOptions,
                          patioNotes,
                          exclusions: budgetExclusions,
                          processStatus: "Em andamento",
                          internalReview:
                            activeAppointment.budget?.internalReview,
                        };
                        const vehicleAlreadyArrived = activeAppointment.date <= iso(new Date());
                        const updated: Appt = {
                          ...activeAppointment,
                          ...(deliveryDate
                            ? {
                                serviceTimeMode: "date" as const,
                                serviceTimeDate: deliveryDate,
                                serviceTimeDuration: "",
                                deliveryNote,
                              }
                            : {}),
                          status: "servico",
                          inProgress: vehicleAlreadyArrived,
                          vehicleEnteredAt: vehicleAlreadyArrived
                            ? activeAppointment.vehicleEnteredAt || new Date().toISOString()
                            : activeAppointment.vehicleEnteredAt,
                          serviceScheduled:
                            vehicleAlreadyArrived
                              ? activeAppointment.serviceScheduled
                              : true,
                          serviceScheduledFor:
                            vehicleAlreadyArrived
                              ? activeAppointment.serviceScheduledFor
                              : activeAppointment.date,
                          serviceScheduledTime:
                            vehicleAlreadyArrived
                              ? activeAppointment.serviceScheduledTime
                              : activeAppointment.time,
                          budget,
                          budgetEditedBy: user.displayName,
                          budgetEditedAt: new Date().toISOString(),
                          lastEditedBy: user.displayName,
                          lastEditedAt: new Date().toISOString(),
                          _updatedAt: Date.now(),
                        };
                        DISPLAY_APPT = updated;
                        setActiveAppointment(updated);
                        setAppointments((list) => list.map((a) => a.id === updated.id ? updated : a));
                        setProcessStatus("Em andamento");
                        setSavedAt(
                          new Date().toLocaleTimeString("pt-BR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          }),
                        );
                        setView("agenda");
                        scrollTo(0, 0);
                        window.setTimeout(() => {
                          alert(
                            "Serviço aprovado e salvo. O atendimento foi atualizado na Agenda.",
                          );
                        }, 0);
                      }}
                    >
                      Aprovar e salvar serviço
                    </button>
                  </div>
                </>
              )}
              {view === "torque" && (
                <>
                  <div className="workflowbar">
                    <b>
                      Status:{" "}
                      <span
                        className={
                          processStatus === "Em andamento"
                            ? "working"
                            : "finished"
                        }
                      >
                        {processStatus}
                      </span>
                    </b>
                    {savedAt && <small>Salvo às {savedAt}</small>}
                  </div>
                  <div className="printable">
                    <Collapse
                      title="⌖ Geometria / Alinhamento"
                      subtitle="Medições de camber, caster e convergência"
                      open={!!torqueOpen.geometry}
                      set={() =>
                        setTorqueOpen({
                          ...torqueOpen,
                          geometry: !torqueOpen.geometry,
                        })
                      }
                    >
                      <div className="geometry bare">
                        {[
                          "Camber",
                          "Caster",
                          "Alinhamento (convergência)",
                          "Posição do volante",
                        ].map((item) => {
                          const values = geometry[item] ?? {
                            frontLeft: "",
                            frontRight: "",
                            rearLeft: "",
                            rearRight: "",
                            condition: "",
                          };
                          return (
                            <div key={item}>
                              <b>{item}</b>
                              <input
                                placeholder="Diant. Esq."
                                value={values.frontLeft}
                                onChange={(event) =>
                                  updateGeometryField(
                                    item,
                                    "frontLeft",
                                    event.target.value,
                                  )
                                }
                              />
                              <input
                                placeholder="Diant. Dir."
                                value={values.frontRight}
                                onChange={(event) =>
                                  updateGeometryField(
                                    item,
                                    "frontRight",
                                    event.target.value,
                                  )
                                }
                              />
                              <input
                                placeholder="Tras. Esq."
                                value={values.rearLeft}
                                onChange={(event) =>
                                  updateGeometryField(
                                    item,
                                    "rearLeft",
                                    event.target.value,
                                  )
                                }
                              />
                              <input
                                placeholder="Tras. Dir."
                                value={values.rearRight}
                                onChange={(event) =>
                                  updateGeometryField(
                                    item,
                                    "rearRight",
                                    event.target.value,
                                  )
                                }
                              />
                              <select
                                value={values.condition}
                                onChange={(event) =>
                                  updateGeometryField(
                                    item,
                                    "condition",
                                    event.target.value,
                                  )
                                }
                              >
                                <option value="">Situação</option>
                                <option>OK</option>
                                <option>Atenção</option>
                                <option>Não OK</option>
                              </select>
                            </div>
                          );
                        })}
                      </div>
                    </Collapse>
                    {[
                      ["front", "Suspensão dianteira", FRONT, true],
                      ["rear", "Suspensão traseira", REAR, true],
                      ["safe", "Conferência de segurança", SAFE, false],
                      ["tq", "Torques de segurança", TQ, false],
                    ].map((x: any) => (
                      <Collapse
                        key={x[0]}
                        title={"◇ " + x[1]}
                        subtitle="Toque para abrir ou fechar"
                        open={!!torqueOpen[x[0]]}
                        set={() =>
                          setTorqueOpen({
                            ...torqueOpen,
                            [x[0]]: !torqueOpen[x[0]],
                          })
                        }
                      >
                        <Check
                          title={x[1]}
                          items={x[2]}
                          vals={checks}
                          set={setChecks}
                          tri={x[3]}
                        />
                      </Collapse>
                    ))}
                    <Collapse
                      title="✓ Finalização"
                      subtitle="Liberação, orientação e responsáveis"
                      open={torqueOpen.final}
                      set={() =>
                        setTorqueOpen({
                          ...torqueOpen,
                          final: !torqueOpen.final,
                        })
                      }
                    >
                      <div className="card bare">
                        {activeAppointment && (
                          <div className="conference-required-card">
                            <div>
                              <b>Dados obrigatórios para finalizar</b>
                              <small>
                                Preencha ou confira estes dados sem precisar
                                voltar ao agendamento.
                              </small>
                            </div>
                            <div className="conference-required-grid">
                              <label>
                                Veículo
                                <input
                                  value={activeAppointment.vehicle}
                                  placeholder="Informe o veículo"
                                  onChange={(e) =>
                                    updateRequiredVehicleField(
                                      "vehicle",
                                      e.target.value,
                                    )
                                  }
                                />
                              </label>
                              <label>
                                Placa
                                <input
                                  value={activeAppointment.plate}
                                  placeholder="Informe a placa"
                                  onChange={(e) =>
                                    updateRequiredVehicleField(
                                      "plate",
                                      e.target.value,
                                    )
                                  }
                                />
                              </label>
                              <label>
                                KM
                                <input
                                  value={activeAppointment.km}
                                  inputMode="numeric"
                                  placeholder="Informe o KM"
                                  onChange={(e) =>
                                    updateRequiredVehicleField(
                                      "km",
                                      e.target.value,
                                    )
                                  }
                                />
                              </label>
                              <span className="conference-current-status">
                                <b>Status atual</b>
                                <strong>
                                  {processStatus === "Finalizado"
                                    ? completedAttendanceLabel(
                                        activeAppointment,
                                      )
                                    : "Em conferência"}
                                </strong>
                              </span>
                            </div>
                          </div>
                        )}
                        <div className="final">
                          <label>
                            <input
                              type="checkbox"
                              checked={finalization.serviceCompleted}
                              onChange={(e) =>
                                setFinalization({
                                  ...finalization,
                                  serviceCompleted: e.target.checked,
                                })
                              }
                            />
                            Serviço finalizado conforme padrão Monocenter
                          </label>
                          <label>
                            <input
                              type="checkbox"
                              checked={finalization.vehicleReleased}
                              onChange={(e) =>
                                setFinalization({
                                  ...finalization,
                                  vehicleReleased: e.target.checked,
                                })
                              }
                            />
                            Veículo liberado para entrega
                          </label>
                          <label>
                            <input
                              type="checkbox"
                              checked={finalization.clientOriented}
                              onChange={(e) =>
                                setFinalization({
                                  ...finalization,
                                  clientOriented: e.target.checked,
                                })
                              }
                            />
                            Cliente orientado sobre revisão e garantia
                          </label>
                        </div>
                        <textarea
                          value={finalization.note}
                          onChange={(e) =>
                            setFinalization({
                              ...finalization,
                              note: e.target.value,
                            })
                          }
                          placeholder="Atenção / observação: preencher apenas o relacionado ao serviço executado"
                        />
                        <div className="sign">
                          {[
                            ["Técnico", "technician"],
                            ["Execução do serviço", "executor"],
                            ["Conferente final", "checker"],
                          ].map(([label, field]) => (
                            <label key={field}>
                              {label}
                              <input
                                value={
                                  finalization[
                                    field as keyof typeof finalization
                                  ] as string
                                }
                                onChange={(e) =>
                                  setFinalization({
                                    ...finalization,
                                    [field]: e.target.value,
                                  })
                                }
                                placeholder="Nome do responsável"
                              />
                            </label>
                          ))}
                        </div>
                      </div>
                    </Collapse>
                  </div>
                  {activeAppointment &&
                    (!activeAppointment.vehicle.trim() ||
                      !activeAppointment.plate.trim() ||
                      !activeAppointment.km.trim()) && (
                      <div className="required-vehicle-warning" role="alert">
                        <b>Preenchimento obrigatório para finalizar</b>
                        <span>
                          Abra “Finalização” e complete:{" "}
                          {[
                            !activeAppointment.vehicle.trim() && "veículo",
                            !activeAppointment.plate.trim() && "placa",
                            !activeAppointment.km.trim() && "KM",
                          ]
                            .filter(Boolean)
                            .join(", ")}
                          .
                        </span>
                      </div>
                    )}
                  <Actions
                    back={() => go("proposta")}
                    next={() => {
                      if (!activeAppointment) return;
                      const missing = [
                        !activeAppointment.vehicle.trim() && "veículo",
                        !activeAppointment.plate.trim() && "placa",
                        !activeAppointment.km.trim() && "KM",
                      ].filter(Boolean);
                      if (missing.length) {
                        alert(
                          `Não é possível finalizar. Preencha nesta tela: ${missing.join(", ")}.`,
                        );
                        return;
                      }
                      setProcessStatus("Finalizado");
                      const updated: Appt = {
                        ...activeAppointment,
                        status: "servico",
                        inProgress: false,
                        budget: {
                          parts,
                          selectedServices,
                          serviceQty,
                          servicePrices,
                          serviceCourtesy,
                          manualServices,
                          proposalPaymentOptions,
                          patioNotes,
                          exclusions: budgetExclusions,
                          processStatus: "Finalizado",
                          internalReview:
                            activeAppointment.budget?.internalReview,
                        },
                        conference: {
                          checks,
                          geometry,
                          finalization,
                          finalizedBy: user.displayName,
                          finalizedAt: new Date().toISOString(),
                        },
                        lastEditedBy: user.displayName,
                        lastEditedAt: new Date().toISOString(),
                        _updatedAt: Date.now(),
                      };
                      DISPLAY_APPT = updated;
                      setActiveAppointment(updated);
                      // Orçamentos enviados pelo WhatsApp possuem uma ficha
                      // original e outra na agenda. Ao finalizar uma delas,
                      // as duas precisam registrar o mesmo encerramento.
                      const ownerId =
                        activeAppointment.sourceAppointmentId ??
                        activeAppointment.id;
                      setAppointments((list) =>
                        list.map((a) =>
                          a.id === ownerId || a.sourceAppointmentId === ownerId
                            ? {
                                ...a,
                                status: "servico",
                                inProgress: false,
                                budget: updated.budget,
                                conference: updated.conference,
                                lastEditedBy: user.displayName,
                                lastEditedAt: updated.lastEditedAt,
                                _updatedAt: Date.now(),
                              }
                            : a,
                        ),
                      );
                      setView("agenda");
                      scrollTo(0, 0);
                    }}
                    b="Voltar ao orçamento"
                    n="Finalizar conferência"
                  />
                </>
              )}
              {view === "geometria" && activeAppointment && (
                <GeometryTechnicalReport
                  appointment={activeAppointment}
                  currentUser={user}
                  onBack={() => go("proposta")}
                  onContinue={() => go("torque")}
                  onSave={saveGeometryReport}
                />
              )}
            </section>
          )}
        {view === "atendimento" && activeAppointment && (
          <AttendanceSummary
            appointment={activeAppointment}
            currentUser={user}
            roundStep={roundStep}
            onBack={() => go("agenda")}
            onSaveGeometry={saveGeometryReport}
            onEditConference={() => {
              setChecks(activeAppointment.conference?.checks ?? {});
              setGeometry(activeAppointment.conference?.geometry ?? {});
              setFinalization(
                activeAppointment.conference?.finalization ?? {
                  serviceCompleted: false,
                  vehicleReleased: false,
                  clientOriented: false,
                  note: "",
                  technician: activeAppointment.tech ?? "",
                  executor: "",
                  checker: "",
                },
              );
              setProcessStatus("Finalizado");
              setTorqueOpen({
                front: false,
                rear: false,
                safe: false,
                tq: false,
                final: false,
              });
              setView("torque");
              scrollTo(0, 0);
            }}
          />
        )}
        {(view === "relatorios" ||
          view === "veiculos" ||
          view === "orcamentos_abertos" ||
          view === "orcamentos_whats") && (
          <Reports
            data={appointments}
            user={user}
            initialMode={
              view === "veiculos"
                ? "andamento"
                : view === "orcamentos_abertos" || view === "orcamentos_whats"
                  ? "abertos"
                  : "registros"
            }
            initialQuoteScope={view === "orcamentos_whats" ? "whatsapp" : "todos"}
            whatsOnly={view === "orcamentos_whats"}
            backToWhats={() => {
              setView("orcamento_whats");
              scrollTo(0, 0);
            }}
            open={(a: Appt) => {
              DISPLAY_APPT = a;
              setActiveAppointment(a);
              setEvaluator(a.tech ?? availableTechs[0] ?? "");
              setStatus(a.evaluation?.status ?? {});
              setQuoteItems(a.evaluation?.quoteItems ?? {});
              setQuoteExclusions(a.evaluation?.quoteExclusions ?? {});
              setCustom(a.evaluation?.custom ?? []);
              setEvaluationNotes(a.evaluation?.notes ?? {});
              setChecks(a.conference?.checks ?? {});
              setGeometry(a.conference?.geometry ?? {});
              setFinalization(
                a.conference?.finalization ?? {
                  serviceCompleted: false,
                  vehicleReleased: false,
                  clientOriented: false,
                  note: "",
                  technician: a.tech ?? "",
                  executor: "",
                  checker: "",
                },
              );
              if (a.budget) {
                setParts(sanitizeBudgetParts(a.budget.parts));
                setSelectedServices(a.budget.selectedServices ?? []);
                setServiceQty(a.budget.serviceQty ?? {});
                setServicePrices(a.budget.servicePrices ?? {});
                setServiceCourtesy(a.budget.serviceCourtesy ?? {});
                setManualServices(a.budget.manualServices ?? []);
                setProposalPaymentOptions({ pix: true, card: true, card10: false, ...(a.budget.proposalPaymentOptions ?? {}) });
                setPatioNotes(a.budget.patioNotes ?? "");
                setBudgetExclusions(a.budget.exclusions ?? {});
                setProcessStatus(a.budget.processStatus ?? "Em andamento");
              } else {
                setParts([]);
                setSelectedServices([]);
                setServiceQty({});
                setServicePrices({});
                setServiceCourtesy({});
                setManualServices([]);
                setProposalPaymentOptions({ pix: true, card: true, card10: false });
                setPatioNotes("");
                setBudgetExclusions({});
                setProcessStatus("Em andamento");
              }
              setView(
                a.type === "revisao" && !a.review
                  ? "revisao"
                  : a.budget?.processStatus === "Finalizado"
                    ? "atendimento"
                    : a.status === "servico"
                      ? "torque"
                      : a.status === "avaliou"
                        ? "orcamento"
                        : "avaliacao",
              );
              scrollTo(0, 0);
            }}
            edit={(a: Appt) => setModal(a)}
            remove={(a: Appt) => {
              if (
                confirm(
                  hasLinkedAgendaAppointment(a, appointments)
                    ? `Excluir somente o orçamento Whats de ${a.client} deste relatório?\n\nO atendimento que já foi enviado para a agenda será mantido.`
                    : `ATENÇÃO: deseja realmente excluir o registro de ${a.client}? Esta ação não poderá ser desfeita.`,
                )
              ) {
                syncBlockedUntil.current = Date.now() + 4000;
                setDeletedAppointmentIds((ids) => [...new Set([...ids, a.id])]);
                setAppointments((list) => list.filter((x) => x.id !== a.id));
              }
            }}
            updateQuoteFollowUp={(id: number, changes: Partial<Appt>) => {
              const now = new Date().toISOString();
              syncBlockedUntil.current = Date.now() + 4000;
              setAppointments((list) =>
                list.map((appointment) =>
                  appointment.id === id
                    ? {
                        ...appointment,
                        ...changes,
                        quoteFollowUpUpdatedBy: user.displayName,
                        quoteFollowUpUpdatedAt: now,
                        lastEditedBy: user.displayName,
                        lastEditedAt: now,
                        _updatedAt: Date.now(),
                      }
                    : appointment,
                ),
              );
            }}
            onSetWorkshopPosition={(id: number, position?: number | string) => {
              const now = new Date().toISOString();
              syncBlockedUntil.current = Date.now() + 4000;
              setAppointments((list) =>
                list.map((appointment) => {
                  if (appointment.id === id)
                    return {
                      ...appointment,
                      workshopPosition: position,
                      workshopPositionUpdatedBy: user.displayName,
                      workshopPositionUpdatedAt: now,
                      lastEditedBy: user.displayName,
                      lastEditedAt: now,
                      _updatedAt: Date.now(),
                    };
                  if (position && appointment.workshopPosition === position)
                    return {
                      ...appointment,
                      workshopPosition: undefined,
                      workshopPositionUpdatedBy: user.displayName,
                      workshopPositionUpdatedAt: now,
                      _updatedAt: Date.now(),
                    };
                  return appointment;
                }),
              );
            }}
            scheduleQuote={(source: Appt, date: string, time: string) => {
              const now = new Date().toISOString();
              const scheduled: Appt = {
                ...source,
                appointmentServiceType: appointmentTypeFromBudget(source.budget),
                id: Date.now(),
                date,
                time,
                status: "agendado",
                // O orçamento original continua identificado como WhatsApp.
                // A cópia criada na agenda passa a ser um atendimento normal.
                quoteChannel: undefined,
                inProgress: false,
                startedAt: undefined,
                serviceScheduled: true,
                serviceScheduledFor: date,
                serviceScheduledTime: time,
                sourceAppointmentId: source.id,
                serviceAppointmentId: undefined,
                scheduledBy: user.displayName,
                createdAt: now,
                lastEditedBy: user.displayName,
                lastEditedAt: now,
                _updatedAt: Date.now(),
                note: [
                  source.note?.trim(),
                  "Prévia de orçamento enviada pelo WhatsApp. Itens e valores foram trazidos do orçamento original.",
                ].filter(Boolean).join("\n\n"),
                internalNote: "CLIENTE JÁ POSSUI ORÇAMENTO PRÉVIO, enviado pelo WhatsApp.",
              };
              syncBlockedUntil.current = Date.now() + 4000;
              setAppointments((list) => [
                ...list.map((appointment) => appointment.id === source.id
                  ? {
                      ...appointment,
                      appointmentServiceType: appointmentTypeFromBudget(source.budget),
                      serviceScheduled: true,
                      serviceScheduledFor: date,
                      serviceScheduledTime: time,
                      serviceAppointmentId: scheduled.id,
                      scheduledBy: user.displayName,
                      lastEditedBy: user.displayName,
                      lastEditedAt: now,
                      _updatedAt: Date.now(),
                    }
                  : appointment),
                scheduled,
              ]);
            }}
            message={(text: string, phone = "", appointment?: Appt) => {
              setQuoteMessageFor(null);
              setConfirmationMessageFor(null);
              setMessageAppointmentId(appointment?.id ?? null);
              setMessagePhone(phone);
              setMessage(text);
            }}
          />
        )}{" "}
        {view === "compras" && (
          <PurchaseOrders
            appointments={appointments}
            checks={purchaseChecks}
            orderStates={purchaseOrderStates}
            currentUser={user.displayName}
            setChecks={(updater: any) => {
              syncBlockedUntil.current = Date.now() + 4000;
              setPurchaseChecks(updater);
            }}
            setOrderStates={(updater: any) => {
              syncBlockedUntil.current = Date.now() + 4000;
              setPurchaseOrderStates(updater);
            }}
            setWorkOrder={(ownerId: number, workOrder: string) => {
              syncBlockedUntil.current = Date.now() + 4000;
              setAppointments((list) =>
                list.map((appointment) =>
                  appointment.id === ownerId ||
                  appointment.sourceAppointmentId === ownerId
                    ? {
                        ...appointment,
                        workOrder,
                        lastEditedBy: user.displayName,
                        lastEditedAt: new Date().toISOString(),
                        _updatedAt: Date.now(),
                      }
                    : appointment,
                ),
              );
            }}
          />
        )}
        {view === "historico" && <History />}
        {view === "config" && (
          <Config
            user={user}
            techs={availableTechs}
            setTechs={(names: string[]) =>
              setTechs(
                names.filter(
                  (name) => name.trim().toLocaleLowerCase("pt-BR") !== "anna",
                ),
              )
            }
            holidays={holidays}
            setHolidays={setHolidays}
            templates={templates}
            setTemplates={setTemplates}
            footerSize={footerSize}
            setFooterSize={setFooterSize}
            roundStep={roundStep}
            setRoundStep={setRoundStep}
            statusColors={statusColors}
            setStatusColors={setStatusColors}
            quickQuoteServiceIndexes={quickQuoteServiceIndexes}
            setQuickQuoteServiceIndexes={setQuickQuoteServiceIndexes}
          />
        )}
        <div className="bottom">
          {nav
            .filter((n) =>
              !["proposta", "config", "relatorios", "orcamentos_abertos"].includes(
                n[0],
              ),
            )
            .map((n) => (
              <button
                className={view === n[0] ? "on" : ""}
                onClick={() => {
                  if (["avaliacao", "orcamento", "proposta", "torque"].includes(n[0])) {
                    setActiveAppointment(null);
                    setView("agenda");
                    scrollTo(0, 0);
                    return;
                  }
                  go(n[0]);
                }}
                key={n[0]}
              >
                <i>{n[2]}</i>
                <small>{n[1]}</small>
              </button>
            ))}
        </div>
        {modal && (
          <Modal
            initial={modal === true ? undefined : modal}
            currentUser={user.displayName}
            existingAppointments={appointments}
            close={() => setModal(false)}
            remove={(a: Appt) => {
              syncBlockedUntil.current = Date.now() + 4000;
              setDeletedAppointmentIds((ids) => [...new Set([...ids, a.id])]);
              setAppointments((list) => list.filter((x) => x.id !== a.id));
              setModal(false);
            }}
            save={(a: Appt) => {
              const previousAppointment = appointments.find((x) => x.id === a.id);
              const isNewAppointment = !previousAppointment;
              const isDirectApproval = !!a.approvedFromSchedule && a.status === "servico" &&
                (!previousAppointment?.approvedFromSchedule || previousAppointment.status !== "servico");
              const now = new Date().toISOString();
              syncBlockedUntil.current = Date.now() + 4000;
              const updated = {
                ...a,
                // Editar e salvar um orçamento que estava fora da agenda é a
                // ação de reagendamento: ele volta a ocupar a nova data.
                hiddenFromAgenda: false,
                revertedScheduleCopy: false,
                ...(a.approvedFromSchedule && a.status === "servico" && a.serviceScheduled ? {
                  serviceScheduledFor: a.date, serviceScheduledTime: a.time,
                } : {}),
                vehicleEnteredAt:
                  a.inProgress && !a.vehicleEnteredAt ? now : a.vehicleEnteredAt,
                scheduledBy: a.scheduledBy || user.displayName,
                createdAt: a.createdAt || now,
                lastEditedBy: user.displayName,
                lastEditedAt: now,
                _updatedAt: Date.now(),
              };
              setDeletedAppointmentIds((ids) =>
                ids.filter((id) => id !== a.id),
              );
              setAppointments((current) => current.some((x) => x.id === a.id) ? current.map((x) => x.id === a.id ? updated : x) : [...current, updated]);
              setModal(false);
              if (isDirectApproval) {
                pendingSave.current = true;
                setDatabaseSaveStatus("pending");
              }
              if ((isNewAppointment || isDirectApproval) && updated.type !== "bloqueio") {
                const confirmationText = String(templates.agendamento || defaultTemplates.agendamento || "")
                  .replaceAll("{cliente}", updated.client || "cliente")
                  .replaceAll("{data}", fmt(updated.date))
                  .replaceAll("{hora}", updated.time || "horário combinado")
                  .replaceAll("{veiculo}", updated.vehicle || "veículo")
                  .replaceAll("{placa}", updated.plate || "sem placa");
                setQuoteMessageFor(null);
                setConfirmationMessageFor(null);
                setMessageAppointmentId(updated.id);
                setMessagePhone(updated.phone || "");
                setMessage(
                  withMonocenterLocation(withServiceTime(withDirectApprovedServices(confirmationText, updated), updated)),
                );
              }
            }}
          />
        )}
        {attendancePreview && (
          <AttendancePreviewModal
            appointment={
              appointments.find((item) => item.id === attendancePreview.id) ??
              attendancePreview
            }
            roundStep={roundStep}
            close={() => setAttendancePreview(null)}
            openEntryChecklist={(appointment: Appt) => {
              setAttendancePreview(null);
              setVehicleEntryChecklist(appointment);
            }}
          />
        )}
        {vehicleEntryChecklist && (
          <VehicleEntryChecklistModal
            appointment={vehicleEntryChecklist}
            currentUser={user.displayName}
            close={() => {
              setVehicleEntryChecklist(null);
              setView("agenda");
              scrollTo(0, 0);
            }}
            save={(entryChecklist: VehicleEntryChecklist) => {
              const now = new Date().toISOString();
              const updated = { ...vehicleEntryChecklist, entryChecklist, lastEditedBy: user.displayName, lastEditedAt: now, _updatedAt: Date.now() };
              DISPLAY_APPT = updated;
              setActiveAppointment((current) => current?.id === updated.id ? updated : current);
              setAppointments((list) => list.map((item) => item.id === updated.id ? updated : item));
              setVehicleEntryChecklist(null);
              setView("agenda");
              scrollTo(0, 0);
            }}
          />
        )}
        {evaluationEntry && (
          <EvaluationStartModal
            appointment={evaluationEntry}
            techs={availableTechs}
            currentUser={user.displayName}
            close={() => setEvaluationEntry(null)}
            proceed={({
              evaluator: selectedEvaluator,
              startedAt,
              vehicle,
              plate,
              evaluateParts,
              attendanceNote,
            }: any) => {
              syncBlockedUntil.current = Date.now() + 4000;
              const skipPartsEvaluation = evaluateParts === "nao";
              const noteOnlyAttendance = evaluateParts === "anotacao";
              const vehicleAlreadyArrived = evaluationEntry.date <= iso(new Date());
              const completedAt = new Date().toISOString();
              const opened: Appt = {
                ...evaluationEntry,
                vehicle: vehicle.trim(),
                plate: plate.trim().toLocaleUpperCase("pt-BR"),
                tech: selectedEvaluator,
                startedAt,
                status: noteOnlyAttendance
                  ? "servico"
                  : skipPartsEvaluation
                  ? "avaliou"
                  : evaluationEntry.status,
                partsEvaluationSkipped: skipPartsEvaluation || noteOnlyAttendance,
                attendanceNote: noteOnlyAttendance ? attendanceNote.trim() : evaluationEntry.attendanceNote,
                // Para atendimento futuro, a recepção pode montar o
                // orçamento antes, sem informar que o carro já está aqui.
                inProgress: noteOnlyAttendance ? false : vehicleAlreadyArrived,
                vehicleEnteredAt: vehicleAlreadyArrived
                  ? evaluationEntry.vehicleEnteredAt || new Date().toISOString()
                  : evaluationEntry.vehicleEnteredAt,
                budget: noteOnlyAttendance
                  ? {
                      parts: [],
                      selectedServices: [],
                      serviceQty: {},
                      servicePrices: {},
                      serviceCourtesy: {},
                      manualServices: [],
                      proposalPaymentOptions: { pix: true, card: true, card10: false },
                      patioNotes: "",
                      exclusions: {},
                      processStatus: "Finalizado",
                    }
                  : evaluationEntry.budget,
                conference: noteOnlyAttendance
                  ? {
                      checks: evaluationEntry.conference?.checks ?? {},
                      geometry: evaluationEntry.conference?.geometry ?? {},
                      finalizedAt: completedAt,
                      finalizedBy: user.displayName,
                      finalization: {
                        serviceCompleted: true,
                        vehicleReleased: true,
                        clientOriented: true,
                        note: attendanceNote.trim(),
                        technician: selectedEvaluator,
                        executor: selectedEvaluator,
                        checker: user.displayName,
                      },
                    }
                  : evaluationEntry.conference,
                lastEditedBy: user.displayName,
                lastEditedAt: completedAt,
                _updatedAt: Date.now(),
              };
              DISPLAY_APPT = opened;
              setActiveAppointment(opened);
              setAppointments((list) =>
                list.map((item) => (item.id === opened.id ? opened : item)),
              );
              setEvaluator(selectedEvaluator);
              setStarted(startedAt);
              setStatus(opened.evaluation?.status ?? {});
              setQuoteItems(opened.evaluation?.quoteItems ?? {});
              setQuoteExclusions(opened.evaluation?.quoteExclusions ?? {});
              setCustom(opened.evaluation?.custom ?? []);
              setEvaluationNotes(opened.evaluation?.notes ?? {});
              setChecks(opened.conference?.checks ?? {});
              setGeometry(opened.conference?.geometry ?? {});
              setFinalization(
                opened.conference?.finalization ?? {
                  serviceCompleted: false,
                  vehicleReleased: false,
                  clientOriented: false,
                  note: "",
                  technician: selectedEvaluator,
                  executor: "",
                  checker: "",
                },
              );
              if (opened.budget) {
                setParts(sanitizeBudgetParts(opened.budget.parts));
                setSelectedServices(opened.budget.selectedServices ?? []);
                setServiceQty(opened.budget.serviceQty ?? {});
                setServicePrices(opened.budget.servicePrices ?? {});
                setServiceCourtesy(opened.budget.serviceCourtesy ?? {});
                setManualServices(opened.budget.manualServices ?? []);
                setProposalPaymentOptions({ pix: true, card: true, card10: false, ...(opened.budget.proposalPaymentOptions ?? {}) });
                setPatioNotes(opened.budget.patioNotes ?? "");
                setBudgetExclusions(opened.budget.exclusions ?? {});
                setProcessStatus(opened.budget.processStatus ?? "Em andamento");
              } else {
                setParts([]);
                setSelectedServices([]);
                setServiceQty({});
                setServicePrices({});
                setServiceCourtesy({});
                setManualServices([]);
                setProposalPaymentOptions({ pix: true, card: true, card10: false });
                setPatioNotes("");
                setBudgetExclusions({});
                setProcessStatus("Em andamento");
              }
              setCheckOpen(false);
              setPartsOpen(false);
              setServicesOpen(skipPartsEvaluation && !noteOnlyAttendance);
              setEvaluationEntry(null);
              setView(noteOnlyAttendance ? "agenda" : skipPartsEvaluation ? "orcamento" : "avaliacao");
              scrollTo(0, 0);
            }}
          />
        )}
        {message && (
          <Message
            text={message}
            approvalConfirmation={message.includes("*Serviços aprovados:*")}
            saveStatus={message.includes("*Serviços aprovados:*") ? databaseSaveStatus : "saved"}
            phone={messagePhone}
            confirmationMessage={view === "agenda" || !!confirmationMessageFor}
            appointment={appointments.find((item) => item.id === (messageAppointmentId ?? confirmationMessageFor ?? quoteMessageFor)) ?? null}
            close={() => {
              setMessage("");
              setMessagePhone("");
              setMessageAppointmentId(null);
              setQuoteMessageFor(null);
              setConfirmationMessageFor(null);
            }}
            sent={
              quoteMessageFor
                ? !!appointments.find((a) => a.id === quoteMessageFor)
                    ?.quoteSentAt
                : confirmationMessageFor
                  ? (() => {
                      const appointment = appointments.find(
                        (item) => item.id === confirmationMessageFor,
                      );
                      return !!appointment?.confirmationSentAt && appointment.confirmationSentForDate === appointment.date;
                    })()
                  : false
            }
            onSent={
              quoteMessageFor
                ? () => {
                    const quoteSentAt = new Date().toISOString();
                    const quoteSentBy = user.displayName;
                    const sentAppointment = appointments.find(
                      (appointment) => appointment.id === quoteMessageFor,
                    );
                    setAppointments((list) =>
                      list.map((a) =>
                        a.id === quoteMessageFor
                          ? {
                              ...a,
                              quoteSentAt,
                              quoteSentBy,
                              lastEditedBy: user.displayName,
                              lastEditedAt: quoteSentAt,
                              _updatedAt: Date.now(),
                            }
                          : a,
                      ),
                    );
                    if (activeAppointment?.id === quoteMessageFor) {
                      const updated = {
                        ...activeAppointment,
                        quoteSentAt,
                        quoteSentBy,
                        _updatedAt: Date.now(),
                      };
                      DISPLAY_APPT = updated;
                      setActiveAppointment(updated);
                    }
                    if (sentAppointment?.quoteChannel === "whatsapp") {
                      setQuoteForecastFor(quoteMessageFor);
                      setQuoteForecastDate("");
                      setMessage("");
                      setMessagePhone("");
                      setMessageAppointmentId(null);
                      setQuoteMessageFor(null);
                    }
                  }
                : confirmationMessageFor
                  ? () => {
                      const confirmationSentAt = new Date().toISOString();
                      syncBlockedUntil.current = Date.now() + 4000;
                      setAppointments((list) =>
                        list.map((appointment) =>
                          appointment.id === confirmationMessageFor
                            ? {
                                ...appointment,
                                confirmationSentAt,
                                confirmationSentBy: user.displayName,
                                confirmationSentForDate: appointment.date,
                                lastEditedBy: user.displayName,
                                lastEditedAt: confirmationSentAt,
                                _updatedAt: Date.now(),
                              }
                            : appointment,
                        ),
                      );
                    }
                  : undefined
            }
            closeAfterSent={!!confirmationMessageFor}
            sentLabel={confirmationMessageFor ? "Confirmação enviada" : "Orçamento enviado"}
          />
        )}
        {quoteForecastFor && (
          <div className="backdrop" role="dialog" aria-modal="true" aria-label="Previsão para realizar o serviço">
            <div className="messagebox quote-forecast-box">
              <style>{`.quote-forecast-box{max-width:520px}.quote-forecast-box h2{margin:0 0 8px}.quote-forecast-box p{line-height:1.5;color:#526274}.quote-forecast-box label{display:grid;gap:6px;margin-top:18px;color:#34445c;font-size:12px;font-weight:900}.quote-forecast-box input{padding:11px;border:1px solid #b9c9d9;border-radius:8px;font-size:15px}`}</style>
              <h2>Previsão para realizar o serviço</h2>
              <p>O orçamento foi marcado como enviado. O cliente informou uma previsão para fazer o serviço?</p>
              <label>
                Data para lembrar o cliente <small>(preencha somente se houver previsão)</small>
                <input type="date" value={quoteForecastDate} onChange={(event) => setQuoteForecastDate(event.target.value)} />
              </label>
              <footer>
                <button onClick={() => setQuoteForecastFor(null)}>Não informou previsão</button>
                <button
                  className="primary"
                  onClick={() => {
                    if (!quoteForecastDate) {
                      alert("Informe a data prevista ou escolha ‘Não informou previsão’.");
                      return;
                    }
                    const now = new Date().toISOString();
                    syncBlockedUntil.current = Date.now() + 4000;
                    setAppointments((list) => list.map((appointment) => appointment.id === quoteForecastFor ? {
                      ...appointment,
                      quoteFollowUpDueDate: quoteForecastDate,
                      quoteFollowUpDecision: "message",
                      quoteFollowUpUpdatedBy: user.displayName,
                      quoteFollowUpUpdatedAt: now,
                      lastEditedBy: user.displayName,
                      lastEditedAt: now,
                      _updatedAt: Date.now(),
                    } : appointment));
                    setQuoteForecastFor(null);
                    alert("Lembrete salvo em Orçamentos em aberto.");
                  }}
                >
                  Salvar data para lembrete
                </button>
              </footer>
            </div>
          </div>
        )}
        <ManualQuotePrintSheet
          appointment={activeAppointment}
          parts={parts}
          selectedServices={selectedServices}
          serviceQty={serviceQty}
          servicePrices={servicePrices}
          serviceCourtesy={serviceCourtesy}
          manualServices={manualServices}
          roundStep={roundStep}
        />
        <InvoicePreparationPrintSheet
          appointment={activeAppointment}
          parts={parts}
          selectedServices={selectedServices}
          serviceQty={serviceQty}
          servicePrices={servicePrices}
          serviceCourtesy={serviceCourtesy}
          manualServices={manualServices}
          roundStep={roundStep}
        />
        <PreAttendancePrintSheet appointment={preAttendancePrint} appointments={appointments} showBudgetValues={preAttendanceShowValues} roundStep={roundStep} />
        <AttendanceEvaluationWorksheet appointment={attendanceEvaluationPrint} />
        <PrintDocuments
          parts={parts}
          selectedServices={selectedServices}
          serviceQty={serviceQty}
          servicePrices={servicePrices}
          serviceCourtesy={serviceCourtesy}
          manualServices={manualServices}
          patioNotes={patioNotes}
          checks={checks}
          status={status}
          evaluationNotes={evaluationNotes}
          footerSize={footerSize}
          pieces={pieces}
          serviceTotal={serviceTotal}
          total={total}
          roundStep={roundStep}
        />
      </main>
    </div>
  );
}
function Logo() {
  return (
    <div className="logo textlogo">
      <span>
        <b>MONOCENTER</b>
        <small>Alinhamento Técnico</small>
      </span>
    </div>
  );
}
function DocLogo() {
  return (
    <div className="doclogo">
      <img src="/logo-monocenter.jpg" alt="Monocenter Alinhamento Técnico" />
    </div>
  );
}
function MercosulPlate({ plate, className = "" }: { plate?: string; className?: string }) {
  const suppliedPlate = String(plate || "").trim();
  const value = suppliedPlate
    ? suppliedPlate.toLocaleUpperCase("pt-BR").replace(/[^A-Z0-9-]/g, "")
    : "SEM PLACA";
  return (
    <span className={`mercosul-plate ${className}`.trim()} aria-label={`Placa ${value}`}>
      <span className="mercosul-plate-top"><b>MERCOSUL</b><b>BRASIL</b><i aria-hidden="true" /></span>
      <strong>{value}</strong>
    </span>
  );
}
function Vehicle() {
  const a = DISPLAY_APPT;
  return (
    <>
      <style>{`
        .vehicle .mercosul-plate{display:inline-grid;grid-template-rows:9px 1fr;box-sizing:border-box;width:138px;min-width:138px;height:43px;margin-top:3px;border:1px solid #162f82;border-radius:5px;overflow:hidden;background:#f8f8f7;color:#080808;font-family:Arial,Helvetica,sans-serif;line-height:1}.vehicle .mercosul-plate-top{display:grid;grid-template-columns:1fr 1fr auto;align-items:center;padding:0 4px;background:#153891;color:#fff;font-size:6px;letter-spacing:.4px}.vehicle .mercosul-plate-top b{font-size:6px}.vehicle .mercosul-plate-top i{position:relative;width:11px;height:6px;border-radius:1px;background:#159447}.vehicle .mercosul-plate-top i:after{position:absolute;content:"";inset:1px 2px;background:#f6d64a;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}.vehicle .mercosul-plate>strong{display:flex;align-items:center;justify-content:center;padding-top:1px;color:#090909;font-size:20px;letter-spacing:2px;white-space:nowrap}.vehicle>span{overflow:visible!important}
      `}</style>
      <div className="printheader">
        <b>MONOCENTER ALINHAMENTO TÉCNICO</b>
        <span>
          Av. Itavuvu, 5341 - Jd. Santa Cecília - Sorocaba/SP · WhatsApp (15)
          99657-4741
        </span>
      </div>
      <div className="vehicle">
        <i>▰</i>
        {[
          ["CLIENTE", a.client],
          ["VEÍCULO", a.vehicle || "Não informado"],
          ["PLACA", a.plate || "Não informada"],
          ["KM", a.km || "Não informado"],
          ["TÉCNICO", a.tech || "Saulo"],
        ].map((x) => (
          <span key={x[0]}>
            <small>{x[0]}</small>
            {x[0] === "PLACA" ? <MercosulPlate plate={a.plate} /> : <b>{x[1]}</b>}
          </span>
        ))}
      </div>
    </>
  );
}
function Steps({ view, go }: { view: View; go: (view: View) => void }) {
  const n = (
    { avaliacao: 1, orcamento: 2, proposta: 3, geometria: 4, torque: 5 } as Partial<
      Record<View, number>
    >
  )[view] ?? 1;
  const stages: Array<[string, View]> = [
    ["Avaliação", "avaliacao"],
    ["Orçamento", "orcamento"],
    ["Proposta", "proposta"],
    ["Laudo 3D", "geometria"],
    ["Conferência", "torque"],
  ];
  return (
    <div className="steps">
      {stages.map(([label, target], i) => (
        <span role="button" tabIndex={0} className={i < n ? "done" : ""} key={label} onClick={() => go(target)} onKeyDown={(event) => event.key === "Enter" && go(target)}>
          <i>{i + 1}</i>
          {label}
        </span>
      ))}
    </div>
  );
}
function StageActions({
  view,
  status,
  setStatus,
  hideStatus,
  printPalette,
  setPrintPalette,
  printNoValues,
  printStage,
  exit,
  save,
  savedAt,
}: any) {
  const [saveState, setSaveState] = useState<"idle" | "saving" | "saved">(
      "idle",
    ),
    handleSave = () => {
      if (saveState === "saving") return;
      setSaveState("saving");
      save();
      window.setTimeout(() => setSaveState("saved"), 900);
      window.setTimeout(() => setSaveState("idle"), 3000);
    },
    saveLabel =
      saveState === "saving"
        ? "Salvando…"
        : saveState === "saved"
          ? "Salvo ✓"
          : "Salvar";
  if (!["avaliacao", "orcamento", "proposta", "torque"].includes(view))
    return null;
  const label = {
    avaliacao: "Etapa 1 - Avaliação",
    orcamento: "Etapa 2 - Orçamento",
    proposta: "Etapa 3 - Proposta",
    torque: "Etapa 5 - Conferência",
  }[view as string];
  return (
    <div className="stageactions">
      <style>{`.stageactions .status-os-field{display:grid;gap:4px;padding:7px 10px;border:2px solid #e3a600;border-radius:9px;background:#fff4c8;color:#6b4d00;font-weight:950;box-shadow:0 1px 0 #d19300}.stageactions .status-os-field select{min-width:138px;padding:7px 9px;border:1px solid #c99100;border-radius:6px;background:#fff;color:#172033;font-weight:850}.stageactions .print-palette-choice{display:grid;gap:4px;color:#526274;font-size:10px;font-weight:900}.stageactions .print-palette-choice select{min-width:150px;padding:7px 9px;border:1px solid #b9c5d2;border-radius:7px;background:#fff;color:#172033;font-weight:800}.stageactions .stage-print-menu{position:relative;z-index:3}.stageactions .stage-print-menu summary{list-style:none;background:#1877c9;border:1px solid #0d5eaa;border-radius:8px;color:#fff;padding:10px 14px;font-weight:900;cursor:pointer}.stageactions .stage-print-menu summary::-webkit-details-marker{display:none}.stageactions .stage-print-menu[open] summary{border-radius:8px 8px 0 0}.stageactions .stage-print-menu>div{position:absolute;right:0;top:100%;min-width:225px;padding:6px;background:#fff;border:1px solid #0d5eaa;border-radius:8px 0 8px 8px;box-shadow:0 8px 18px #17203333}.stageactions .stage-print-menu button{display:block;width:100%;padding:9px;border:0;border-radius:5px;background:#fff;color:#172033;text-align:left;font-weight:800}.stageactions .stage-print-menu button:hover{background:#e9f4ff}.page:has(.proposal){padding-bottom:155px!important}`}</style>
      <b>{label}</b>
      {!hideStatus && <label className="status-os-field">
        Status da OS
        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option>Em andamento</option>
          <option>Finalizado</option>
        </select>
      </label>}
      <button
        className={saveState === "saved" ? "save-confirmed" : ""}
        onClick={handleSave}
        disabled={saveState === "saving"}
      >
        {saveLabel}
      </button>
      <button className="stage-exit" onClick={exit}>
        Sair para a agenda
      </button>
      <div className="stage-bottom-actions">
        <button className="stage-exit-bottom" onClick={exit}>
          Sair
        </button>
        <button
          className="stage-save-bottom"
          onClick={handleSave}
          disabled={saveState === "saving"}
          aria-label={`Salvar ${label}`}
        >
          {saveLabel}
        </button>
      </div>
      {view !== "proposta" && <details className="stage-print-menu">
        <summary>🖨 Impressão</summary>
        <div>
          <button type="button" onClick={() => printStage(view)}>Imprimir relatório A4</button>
          {view === "orcamento" && <button type="button" onClick={() => printNoValues(view)}>Imprimir sem valores - pátio</button>}
        </div>
      </details>}
      {view === "orcamento" && (
        <>
          <label className="print-palette-choice">
            Cor da impressão
            <select value={printPalette} onChange={(event) => setPrintPalette(event.target.value)}>
              <option value="pastel">Pastel econômico</option>
              <option value="gray">Cinza econômico</option>
              <option value="mono">Preto e branco</option>
            </select>
          </label>
        </>
      )}
      {savedAt && <small>Último salvamento: {savedAt}</small>}
    </div>
  );
}
function WhatsAppQuoteStart({ quickServiceIndexes, onOpenReports, onStart }: { quickServiceIndexes: number[]; onOpenReports: () => void; onStart: (data: { date: string; client: string; vehicle: string; plate: string; phone: string; mode: "rapido" | "completo" }) => void }) {
  const [draft, setDraft] = useState({
    date: iso(new Date()),
    client: "",
    vehicle: "",
    plate: "",
    phone: "",
    mode: "rapido" as "rapido" | "completo",
  });
  const start = () => {
    if (!draft.date || !draft.client.trim() || !draft.vehicle.trim() || !draft.phone.trim()) {
      alert("Preencha data, nome do cliente, veículo e WhatsApp para iniciar o orçamento.");
      return;
    }
    onStart({
      date: draft.date,
      client: titleCase(draft.client.trim()),
      vehicle: titleCase(draft.vehicle.trim()),
      plate: draft.plate.trim().toLocaleUpperCase("pt-BR"),
      phone: draft.phone.trim(),
      mode: draft.mode,
    });
  };
  return (
    <section className="whatsapp-quote-start">
      <style>{`.whatsapp-quote-start{max-width:820px;margin:25px auto;padding:26px;border:1px solid #d7e2ed;border-radius:16px;background:#fff;box-shadow:0 7px 24px #17203312}.whatsapp-quote-start h2{margin:0;color:#172033}.whatsapp-quote-start p{color:#5e6e80;line-height:1.5}.whatsapp-quote-start .whatsapp-quote-badge{display:inline-block;margin-bottom:10px;padding:6px 10px;border-radius:20px;background:#dff6e7;color:#14713a;font-size:12px;font-weight:900}.whatsapp-quote-start .whatsapp-quote-fields{display:grid;grid-template-columns:150px 1fr 1fr;gap:14px;margin:22px 0}.whatsapp-quote-start label{display:grid;gap:6px;color:#34445c;font-size:12px;font-weight:850}.whatsapp-quote-start label:last-child{grid-column:span 2}.whatsapp-quote-start input{min-width:0;padding:11px 12px;border:1px solid #b9c9d9;border-radius:8px;font-size:15px}.whatsapp-quote-start .whatsapp-quote-mode{display:grid;gap:10px;margin:8px 0 22px}.whatsapp-quote-start .whatsapp-quote-mode>b{font-size:15px;color:#172033}.whatsapp-quote-start .whatsapp-quote-mode label{grid-template-columns:21px 1fr;align-items:start;padding:12px;border:1px solid #c5d4e1;border-radius:10px;background:#f8fbfd;cursor:pointer}.whatsapp-quote-start .whatsapp-quote-mode label.selected{border-color:#198b4c;background:#e9f8ef}.whatsapp-quote-start .whatsapp-quote-mode input{width:18px;height:18px;padding:0}.whatsapp-quote-start .whatsapp-quote-mode small{display:block;margin-top:4px;color:#66778b;font-weight:600}.whatsapp-quote-start footer{display:flex;justify-content:flex-end}.whatsapp-quote-start button{padding:12px 17px;border:1px solid #168247;border-radius:9px;background:#20a456;color:#fff;font-weight:900;cursor:pointer}@media(max-width:680px){.whatsapp-quote-start{margin:10px;padding:18px}.whatsapp-quote-start .whatsapp-quote-fields{grid-template-columns:1fr}.whatsapp-quote-start label:last-child{grid-column:auto}.whatsapp-quote-start footer button{width:100%}}`}</style>
      <span className="whatsapp-quote-badge">ORÇAMENTO SOLICITADO PELO WHATSAPP</span>
      <style>{`.whatsapp-quote-start footer{justify-content:space-between!important;gap:10px}.whatsapp-quote-start button.whatsapp-report-entry{border-color:#2f6fa8;background:#edf5fd;color:#174a78}`}</style>
      <h2>Novo orçamento Whats</h2>
      <p>Escolha primeiro se o cliente quer somente alinhamento e balanceamento, ou um orçamento completo. A placa é opcional e pode ser incluída agora ou posteriormente.</p>
      <div className="whatsapp-quote-fields">
        <label>Data do pedido<input type="date" value={draft.date} onChange={(event) => setDraft({ ...draft, date: event.target.value })} /></label>
        <label>Nome do cliente<input value={draft.client} onChange={(event) => setDraft({ ...draft, client: event.target.value })} placeholder="Nome do cliente" /></label>
        <label>Veículo / modelo<input value={draft.vehicle} onChange={(event) => setDraft({ ...draft, vehicle: event.target.value })} placeholder="Ex.: Onix 1.0" /></label>
        <label>Placa <small>(opcional)</small><input value={draft.plate} onChange={(event) => setDraft({ ...draft, plate: event.target.value.toLocaleUpperCase("pt-BR") })} placeholder="ABC1D23" /></label>
        <label>WhatsApp<input inputMode="tel" value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} placeholder="(15) 99999-9999" /></label>
      </div>
      <div className="whatsapp-quote-mode">
        <b>Qual orçamento o cliente solicitou?</b>
        <label className={draft.mode === "rapido" ? "selected" : ""}><input type="radio" checked={draft.mode === "rapido"} onChange={() => setDraft({ ...draft, mode: "rapido" })} /> <span><strong>Somente alinhamento e balanceamento</strong><small>Orçamento rápido com {quickServiceIndexes.length} serviço{quickServiceIndexes.length === 1 ? "" : "s"} configurado{quickServiceIndexes.length === 1 ? "" : "s"}.</small></span></label>
        <label className={draft.mode === "completo" ? "selected" : ""}><input type="radio" checked={draft.mode === "completo"} onChange={() => setDraft({ ...draft, mode: "completo" })} /> <span><strong>Orçamento completo</strong><small>Abre a avaliação completa para selecionar peças e todos os serviços.</small></span></label>
      </div>
      <footer><button type="button" className="whatsapp-report-entry" onClick={onOpenReports}>▦ Relatório de orçamentos Whats</button><button type="button" onClick={start}>{draft.mode === "rapido" ? "Abrir orçamento rápido →" : "Iniciar avaliação completa →"}</button></footer>
    </section>
  );
}
function QuickWhatsQuote({ appointment, quickServiceIndexes, selectedServices, setSelectedServices, serviceQty, setServiceQty, servicePrices, setServicePrices, onBack, onContinue }: any) {
  const [drafts, setDrafts] = useState<Record<number, string>>({});
  const total = selectedServices.reduce((sum: number, index: number) => sum + servicePrice(index, servicePrices) * Number(serviceQty[index] || 0), 0);
  return <section className="page quick-whats-quote">
    <style>{`.quick-whats-quote{max-width:980px}.quick-whats-quote .quick-head{padding:17px 20px;border-radius:12px;background:#102033;color:#fff}.quick-whats-quote .quick-head h2{margin:0 0 4px;font-size:20px}.quick-whats-quote .quick-head p{margin:0;color:#d9e6f3;font-size:13px}.quick-whats-quote .quick-list{margin-top:14px;display:grid;gap:7px}.quick-whats-quote .quick-row{display:grid;grid-template-columns:22px minmax(180px,1fr) 86px 142px;align-items:center;gap:9px;padding:9px 12px;border:1px solid #d4dfeb;border-radius:9px;background:#fff}.quick-whats-quote .quick-row.off{background:#f5f7f9;opacity:.64}.quick-whats-quote .quick-row>b{font-size:13px}.quick-whats-quote label{display:grid;gap:3px;font-size:10px;font-weight:800}.quick-whats-quote input{box-sizing:border-box;min-width:0;width:100%;padding:7px 8px;border:1px solid #9eb9d2;border-radius:6px;font-size:14px}.quick-whats-quote input[type=checkbox]{width:18px;height:18px;padding:0}.quick-whats-quote .quick-total{display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding:13px 16px;border-radius:9px;background:#102033;color:#fff;font-size:16px}.quick-whats-quote footer{display:flex;justify-content:space-between;gap:12px;margin-top:14px}.quick-whats-quote button{padding:10px 14px;border:1px solid #9cb2c8;border-radius:8px;background:#fff;font-weight:900;cursor:pointer}.quick-whats-quote button.primary{border-color:#188a4b;background:#20a456;color:#fff}@media(max-width:680px){.quick-whats-quote .quick-row{grid-template-columns:24px 1fr 1fr}.quick-whats-quote .quick-row label:last-child{grid-column:2 / -1}.quick-whats-quote footer{flex-direction:column}.quick-whats-quote footer button{width:100%}}`}</style>
    <div className="quick-head"><h2>Orçamento rápido — alinhamento e balanceamento</h2><p>{appointment.client} · {appointment.vehicle}{appointment.plate ? ` · ${appointment.plate}` : ""}. Marque somente o que será enviado ao cliente, informe os valores e avance para a proposta.</p></div>
    <div className="quick-list">{quickServiceIndexes.length ? quickServiceIndexes.map((index: number) => { const selected = selectedServices.includes(index); return <div className={`quick-row ${selected ? "" : "off"}`} key={index}><input aria-label={`Incluir ${SERVICES[index][0]}`} type="checkbox" checked={selected} onChange={() => setSelectedServices(selected ? selectedServices.filter((item: number) => item !== index) : [...selectedServices, index])} /><b>{SERVICES[index][0]}</b><label>Qtd.<input disabled={!selected} type="number" min="1" value={serviceQty[index] ?? 1} onChange={(event) => setServiceQty({ ...serviceQty, [index]: Math.max(1, Number(event.target.value) || 1) })} /></label><label>Valor unitário R$<input disabled={!selected} inputMode="decimal" value={drafts[index] ?? decimalValue(servicePrice(index, servicePrices))} onFocus={(event) => { setDrafts({ ...drafts, [index]: decimalValue(servicePrice(index, servicePrices)) }); event.currentTarget.select(); }} onChange={(event) => { const value = event.target.value; setDrafts({ ...drafts, [index]: value }); setServicePrices({ ...servicePrices, [index]: parseDecimalValue(value) }); }} onBlur={() => { const next = { ...drafts }; delete next[index]; setDrafts(next); }} /></label></div>; }) : <div className="card"><p>Nenhum serviço está configurado. Vá em Configurações e escolha os serviços de orçamento rápido.</p></div>}</div>
    <div className="quick-total"><span>Total do orçamento</span><b>{brl(total)}</b></div>
    <footer><button type="button" onClick={onBack}>← Voltar</button><button className="primary" type="button" disabled={!selectedServices.length} onClick={onContinue}>Avançar para proposta →</button></footer>
  </section>;
}
function ManualEvaluationSheet({ close }: { close: () => void }) {
  return <section className="page manual-evaluation-page">
    <style>{`
      .manual-evaluation-page{max-width:1040px}.manual-evaluation-actions{display:flex;justify-content:space-between;gap:12px;margin-bottom:16px}.manual-evaluation-actions button{padding:11px 15px;border:1px solid #9eb2c7;border-radius:8px;background:#fff;color:#172033;font-weight:900;cursor:pointer}.manual-evaluation-actions .primary{border-color:#1876bd;background:#1877c9;color:#fff}.manual-evaluation-sheet{max-width:210mm;margin:0 auto;padding:8mm;background:#fff;color:#172033;box-shadow:0 2px 14px #17203322}.manual-evaluation-head{display:grid;grid-template-columns:32mm 1fr 34mm;gap:3mm;align-items:stretch}.manual-evaluation-logo{display:grid;place-items:center;border:1px solid #b9c9d9;border-radius:2mm;color:#d71920;font-weight:950;font-size:12pt}.manual-evaluation-title{display:grid;place-items:center;border:1px solid #b9c9d9;border-radius:2mm;background:#edf3f8;text-align:center}.manual-evaluation-title strong{font-size:12pt}.manual-evaluation-title small{font-size:7pt}.manual-evaluation-badge{display:grid;place-items:center;border:1px solid #d1a300;border-radius:2mm;background:#fff1ab;color:#5f4700;font-size:10pt;font-weight:950}.manual-evaluation-data{display:grid;grid-template-columns:1fr 1fr 1fr;gap:2mm;margin:3mm 0}.manual-evaluation-data span{min-height:12mm;padding:2mm;border:1px solid #b9c9d9;border-radius:1mm}.manual-evaluation-data b{display:block;color:#64748b;font-size:6.5pt;text-transform:uppercase}.manual-evaluation-data i{display:block;margin-top:3mm;border-bottom:1px solid #64748b}.manual-evaluation-sheet h3{margin:0 0 2mm;padding:2mm 3mm;border-left:4px solid #d1a300;background:#fff8d7;color:#5f4700;font-size:9pt}.manual-evaluation-sheet table{width:100%;border-collapse:collapse;font-size:7pt}.manual-evaluation-sheet th{padding:1.3mm;border:1px solid #aebdca;background:#eef3f7;text-align:left}.manual-evaluation-sheet td{height:4mm;padding:1mm 1.3mm;border:1px solid #c9d4dd;vertical-align:middle}.manual-evaluation-sheet td.center{text-align:center;font-weight:900}.manual-evaluation-sheet .check{display:inline-block;width:3mm;height:3mm;border:1px solid #415364;border-radius:.5mm}.manual-evaluation-sheet .observation-line{display:block;border-bottom:1px solid #9baaba}.manual-evaluation-footer{margin-top:3mm;padding-top:2mm;border-top:1px solid #b9c9d9;font-size:6.5pt}.manual-evaluation-footer span{display:inline-block;min-width:48mm;margin-right:8mm;border-bottom:1px solid #64748b}@media(max-width:700px){.manual-evaluation-sheet{padding:12px;overflow-x:auto}.manual-evaluation-sheet table{min-width:720px}.manual-evaluation-actions{flex-direction:column}.manual-evaluation-actions button{width:100%}}@media print{body.print-manual-evaluation *{visibility:hidden!important}body.print-manual-evaluation .manual-evaluation-sheet,body.print-manual-evaluation .manual-evaluation-sheet *{visibility:visible!important}body.print-manual-evaluation .manual-evaluation-sheet{position:fixed!important;inset:0!important;width:210mm!important;height:297mm!important;max-width:none!important;box-sizing:border-box!important;margin:0!important;padding:7mm!important;box-shadow:none!important;overflow:hidden!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}@page{size:A4 portrait;margin:0}}`}</style>
    <style>{`.manual-evaluation-sheet table{font-size:6.2pt}.manual-evaluation-sheet th{padding:1mm}.manual-evaluation-sheet td{height:2.9mm;padding:.55mm 1mm;line-height:1}.manual-evaluation-sheet .check{width:2.5mm;height:2.5mm}.manual-evaluation-footer{margin-top:2mm;padding-top:1.5mm}.manual-evaluation-logo{border:0!important;background:transparent!important;overflow:visible!important}.manual-evaluation-logo img{display:block;max-width:31mm;max-height:17mm;width:auto;height:auto;object-fit:contain}`}</style>
    <div className="manual-evaluation-actions"><button type="button" onClick={close}>← Voltar para agenda</button><button className="primary" type="button" onClick={() => printWithTemporaryPage("print-manual-evaluation", "size:A4 portrait;margin:0")}>🖨 Imprimir avaliação manual A4</button></div>
    <section className="manual-evaluation-sheet">
      <header className="manual-evaluation-head"><div className="manual-evaluation-logo"><img src="/logo-monocenter.jpg" alt="Monocenter Alinhamento Técnico" /></div><div className="manual-evaluation-title"><strong>MONOCENTER ALINHAMENTO TÉCNICO</strong><small>Av. Itavuvu, 5341 · Sorocaba/SP · WhatsApp (15) 99657-4741</small></div><div className="manual-evaluation-badge">AVALIAÇÃO</div></header>
      <div className="manual-evaluation-data"><span><b>Cliente</b><i /></span><span><b>Veículo / modelo</b><i /></span><span><b>Placa</b><i /></span><span><b>KM</b><i /></span><span><b>Data</b><i /></span><span><b>Avaliador</b><i /></span></div>
      <h3>Checklist de avaliação técnica — marque o estado encontrado e assinale “Orçar” quando o item precisar entrar no orçamento.</h3>
      <table><thead><tr><th>Nº</th><th>Item avaliado</th><th>Bom</th><th>Atenção</th><th>Urgente</th><th>Orçar</th><th>Observação técnica</th></tr></thead><tbody>{ITEMS.map((item, index) => <tr key={item}><td className="center">{index + 1}</td><td><b>{item}</b></td><td className="center"><i className="check" /></td><td className="center"><i className="check" /></td><td className="center"><i className="check" /></td><td className="center"><i className="check" /></td><td><i className="observation-line" /></td></tr>)}</tbody></table>
      <footer className="manual-evaluation-footer">Relato do cliente: <span /> Assinatura / responsável pela avaliação: <span /></footer>
    </section>
  </section>;
}
function Title({ a, b }: { a: string; b: string }) {
  return (
    <div className="title">
      <h2>{a}</h2>
      <p>{b}</p>
    </div>
  );
}
function Actions({ back, next, b, n }: any) {
  return (
    <div className="actions">
      <button onClick={back}>← {b}</button>
      <button className="primary" onClick={next}>
        {n} →
      </button>
    </div>
  );
}
function Collapse({ title, subtitle, open, set, children }: any) {
  return (
    <section className="collapse">
      <button className="collapsehead" onClick={set}>
        <span>
          <b>{title}</b>
          <small>{subtitle}</small>
        </span>
        <i>{open ? "⌃" : "⌄"}</i>
      </button>
      {open && <div className="collapsebody">{children}</div>}
    </section>
  );
}
function Check({ title, items, vals, set, tri }: any) {
  const all = (kind: "ok" | "na") => {
    const next = { ...vals };
    items.forEach((x: string) => {
      if (tri) {
        next[x + "-ok"] = kind === "ok";
        next[x + "-na"] = kind === "na";
      } else next[x] = kind === "ok";
    });
    set(next);
  };
  return (
    <div className="check bare">
      <div className="checktitle">
        <h2>{title}</h2>
        <span>
          <button onClick={() => all("ok")}>Selecionar todos: conferido</button>
          {tri && (
            <button onClick={() => all("na")}>
              Selecionar todos: não se aplica
            </button>
          )}
        </span>
      </div>
      {items.map((x: string) => {
        const checked = tri ? !!vals[x + "-ok"] : !!vals[x],
          notApplicable = tri ? !!vals[x + "-na"] : false;
        return (
        <div
          key={x}
          className={
            checked
              ? "conference-row-selected conference-row-checked"
              : notApplicable
                ? "conference-row-selected conference-row-na"
                : ""
          }
          style={
            checked
              ? {
                  background: "#e7f7ee",
                  boxShadow: "inset 5px 0 #159957",
                }
              : notApplicable
                ? {
                    background: "#fff6dd",
                    boxShadow: "inset 5px 0 #e0a11a",
                  }
                : undefined
          }
        >
          <span>{x}</span>
          {tri ? (
            <>
              <button
                className={vals[x + "-ok"] ? "hit" : ""}
                onClick={() =>
                  set({
                    ...vals,
                    [x + "-ok"]: !vals[x + "-ok"],
                    [x + "-na"]: false,
                  })
                }
              >
                Conferido
              </button>
              <button
                className={vals[x + "-na"] ? "na hit" : ""}
                onClick={() =>
                  set({
                    ...vals,
                    [x + "-na"]: !vals[x + "-na"],
                    [x + "-ok"]: false,
                  })
                }
              >
                Não se aplica
              </button>
            </>
          ) : (
            <button
              className={vals[x] ? "box hit" : "box"}
              onClick={() => set({ ...vals, [x]: !vals[x] })}
            >
              {vals[x] ? "✓" : ""}
            </button>
          )}
        </div>
        );
      })}
    </div>
  );
}
function Agenda({
  data,
  holidays,
  add,
  showOpenQuotes,
  showInProgress,
  start,
  edit,
  preview,
  printPreAttendance,
  printAttendanceEvaluation,
  revertApprovedService,
  vehicleLeft,
  markNoShow,
  remove,
  message,
  confirmationTemplate,
  prepareConfirmation,
}: any) {
  // Orçamentos iniciados pelo WhatsApp ficam somente no relatório até que
  // sejam enviados manualmente para a agenda.
  const allAppointments = data as Appt[];
  const calendarAppointments = allAppointments
    .filter((appointment) => {
      if (appointment.hiddenFromAgenda) return false;
      if (appointment.quoteChannel !== "whatsapp") return true;
      // Orçamentos Whats normalmente ficam fora da agenda. Caso a cópia
      // agendada ainda não tenha sido recuperada após uma sincronização, porém,
      // o próprio orçamento aprovado é mantido como segurança para o cliente
      // nunca sumir do calendário.
      if (!appointment.serviceScheduled) return false;
      return !allAppointments.some(
        (candidate) =>
          candidate.sourceAppointmentId === appointment.id &&
          candidate.quoteChannel !== "whatsapp" &&
          !candidate.hiddenFromAgenda,
      );
    })
    .map((appointment) => {
      if (appointment.quoteChannel === "whatsapp" && appointment.serviceScheduledFor) {
        return { ...appointment, date: appointment.serviceScheduledFor, time: appointment.serviceScheduledTime || appointment.time };
      }
      // Corrige também as agendas já existentes: se a ficha original do
      // orçamento Whats foi finalizada, a cópia agendada deve ser exibida
      // como finalizada, nunca como serviço pendente.
      const source = appointment.sourceAppointmentId
        ? allAppointments.find((item) => item.id === appointment.sourceAppointmentId)
        : undefined;
      const sourceFinished =
        source?.budget?.processStatus === "Finalizado" ||
        !!source?.conference?.finalizedAt;
      if (!sourceFinished) return appointment;
      return {
        ...appointment,
        status: "servico" as const,
        inProgress: false,
        budget: source?.budget ?? appointment.budget,
        conference: source?.conference ?? appointment.conference,
        geometryReport: source?.geometryReport ?? appointment.geometryReport,
      };
    });
  const today = new Date(),
    todayIso = iso(today),
    tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowIso = iso(tomorrow);
  const [date, setDate] = useState(todayIso),
    [cursor, setCursor] = useState(() => {
      const selected = new Date(`${date}T12:00:00`);
      return new Date(selected.getFullYear(), selected.getMonth(), 1);
    }),
    [mode, setMode] = useState<"dia" | "semana" | "mes">(() => {
      if (typeof window === "undefined") return "mes";
      const savedMode = localStorage.getItem("monocenter-calendar-mode");
      return savedMode === "dia" ||
        savedMode === "semana" ||
        savedMode === "mes"
        ? savedMode
        : "mes";
    }),
    [openCal, setOpenCal] = useState(true),
    [showSaturday, setShowSaturday] = useState(false),
    [showOngoingVehicles, setShowOngoingVehicles] = useState(false),
    [showConfirmationReminders, setShowConfirmationReminders] = useState(false),
    [expandedAppointments, setExpandedAppointments] = useState<number[]>([]),
    [appointmentSearch, setAppointmentSearch] = useState(""),
    [calendarPrintMode, setCalendarPrintMode] = useState<"semana" | "mes">(
      "semana",
    );
  useEffect(() => {
    localStorage.setItem("monocenter-calendar-mode", mode);
  }, [mode]);
  const editCalendarAbsence = (appointment: Appt) =>
    edit(
      appointment.type === "bloqueio"
        ? appointment
        : {
            ...appointment,
            type: "bloqueio",
            client: employeeAbsenceName(appointment),
            note: employeeAbsenceReason(appointment),
            appointmentServiceType: undefined,
          },
    );
  const carryLimitIso = todayIso,
    isBusinessDay = (targetDate: string) => {
      const weekday = new Date(`${targetDate}T12:00:00`).getDay();
      return (
        weekday >= 1 &&
        weekday <= 5 &&
        !holidays.some((holiday: any) => holiday.date === targetDate)
      );
    },
    isCarriedInto = (appointment: Appt, targetDate: string) =>
      !isEmployeeAbsence(appointment) &&
      !!appointment.inProgress &&
      appointment.budget?.processStatus !== "Finalizado" &&
      appointment.date < targetDate &&
      targetDate <= carryLimitIso &&
      isBusinessDay(targetDate),
    appointmentsForDate = (targetDate: string) =>
      calendarAppointments.filter(
        (appointment) =>
          appointment.date === targetDate ||
          isCarriedInto(appointment, targetDate),
      ),
    deliveryForecast = (appointment: Appt) => {
      // A previsão é registrada nas orientações do pátio, por exemplo:
      // "Entrega de 3 a 4 dias (entrega 02/12/2026)".
      // No card da agenda, exibimos somente a data para ela ficar fácil de ver.
      const matches = Array.from(
        String(appointment.budget?.patioNotes ?? "").matchAll(
          /(?:data\s+(?:prevista\s+)?de\s+)?entrega[^0-9]{0,80}?(\d{1,2}[/.\-]\d{1,2}[/.\-]\d{2,4})/gi,
        ),
      );
      return matches.length ? matches[matches.length - 1][1] : "";
    };
  const selectedDate = new Date(date + "T12:00:00"),
    calendarDays = useMemo(() => {
      if (mode === "dia") return [new Date(date + "T12:00:00")];
      if (mode === "semana") {
        const chosen = new Date(date + "T12:00:00"),
          first = new Date(chosen);
        first.setDate(chosen.getDate() - chosen.getDay());
        return Array.from({ length: 7 }, (_, i) => {
          const d = new Date(first);
          d.setDate(first.getDate() + i);
          return d;
        });
      }
      const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1),
        start = new Date(first);
      start.setDate(1 - first.getDay());
      return Array.from({ length: 42 }, (_, i) => {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        return d;
      });
    }, [cursor, date, mode]),
    printWeekDays = (() => {
      const chosen = new Date(`${date}T12:00:00`),
        monday = new Date(chosen),
        weekday = chosen.getDay();
      monday.setDate(chosen.getDate() - (weekday === 0 ? 6 : weekday - 1));
      return Array.from(
        { length: mode === "semana" && !showSaturday ? 5 : 6 },
        (_, index) => {
        const day = new Date(monday);
        day.setDate(monday.getDate() + index);
        return day;
        },
      );
    })(),
    printMonthDays = (() => {
      const first = new Date(cursor.getFullYear(), cursor.getMonth(), 1),
        start = new Date(first);
      start.setDate(1 - first.getDay());
      return Array.from({ length: 42 }, (_, index) => {
        const day = new Date(start);
        day.setDate(start.getDate() + index);
        return day;
      });
    })();
  const isOngoingVehicle = (appointment: Appt) =>
      !isEmployeeAbsence(appointment) &&
      !!appointment.inProgress &&
      appointment.budget?.processStatus !== "Finalizado",
    normalizedAppointmentSearch = normalizeSearch(appointmentSearch),
    compactAppointmentSearch = normalizedAppointmentSearch.replace(/[^a-z0-9]/g, ""),
    appointmentSearchActive = normalizedAppointmentSearch.length >= 2,
    appointmentSearchResults = appointmentSearchActive
      ? calendarAppointments
          .filter((appointment) => {
            if (isEmployeeAbsence(appointment)) return false;
            const client = normalizeSearch(appointment.client || "");
            const plate = normalizeSearch(appointment.plate || "");
            const compactPlate = plate.replace(/[^a-z0-9]/g, "");
            return (
              client.includes(normalizedAppointmentSearch) ||
              plate.includes(normalizedAppointmentSearch) ||
              (!!compactAppointmentSearch && compactPlate.includes(compactAppointmentSearch))
            );
          })
          .sort(
            (first, second) =>
              second.date.localeCompare(first.date) ||
              second.time.localeCompare(first.time, "pt-BR", { numeric: true }),
          )
          .slice(0, 80)
      : [],
    selectedDayAppointments =
      mode === "semana"
        ? calendarAppointments.filter((appointment) => appointment.date === date)
        : appointmentsForDate(date),
    visibleSelectedDayAppointments = selectedDayAppointments.filter(
      (appointment) => !isEmployeeAbsence(appointment),
    ),
    ongoingVehicles = calendarAppointments.filter(isOngoingVehicle),
    dayAppointments = Array.from(
      new Map(
        [
          ...visibleSelectedDayAppointments.filter(
            (appointment) => !isOngoingVehicle(appointment),
          ),
          ...ongoingVehicles,
        ].map((appointment) => [appointment.id, appointment]),
      ).values(),
    ),
    list = [...dayAppointments].sort((first, second) => {
      const groupDifference =
        Number(isOngoingVehicle(first)) - Number(isOngoingVehicle(second));
      if (groupDifference !== 0) return groupDifference;
      if (isOngoingVehicle(first) && isOngoingVehicle(second)) {
        const dateDifference = second.date.localeCompare(first.date);
        if (dateDifference !== 0) return dateDifference;
      }
      return (
        first.time.localeCompare(second.time, "pt-BR", { numeric: true }) ||
        first.client.localeCompare(second.client, "pt-BR")
      );
    }),
    ongoingVehicleCount = ongoingVehicles.length,
    openQuotesCount = calendarAppointments.filter(
      (a) =>
        a.type === "cliente" &&
        a.status === "avaliou" &&
        !a.revertedScheduleCopy &&
        a.quoteFollowUpDecision !== "declined" &&
        !a.serviceAppointmentId &&
        a.budget?.processStatus !== "Finalizado",
    ).length,
    inProgressCount = calendarAppointments.filter(
      (a) =>
        a.inProgress &&
        !isEmployeeAbsence(a) &&
        a.budget?.processStatus !== "Finalizado",
    ).length,
    weekLabels =
      mode === "dia"
        ? [selectedDate.toLocaleDateString("pt-BR", { weekday: "long" })]
        : ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"],
    calendarTitle =
      mode === "mes"
        ? cursor.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
        : mode === "semana"
          ? `${calendarDays[0].toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })} a ${calendarDays[6].toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" })}`
          : fmt(date);
  const confirmationReminders = calendarAppointments
      .filter(
        (appointment) =>
          appointment.date === tomorrowIso &&
          appointment.type !== "bloqueio" &&
          appointment.status === "agendado" &&
          appointment.confirmationReminderEnabled !== false &&
          appointment.confirmationSentForDate !== appointment.date,
      )
      .sort(
        (first, second) =>
          first.time.localeCompare(second.time, "pt-BR", { numeric: true }) ||
          first.client.localeCompare(second.client, "pt-BR"),
      ),
    confirmationReminderState =
      today.getHours() >= 17
        ? "overdue"
        : today.getHours() >= 13
          ? "due"
          : "waiting",
    confirmationWindowText = today.getHours() >= 13 && today.getHours() < 17
      ? "Horário de envio recomendado até as 17h."
      : today.getHours() < 13
        ? "Envios liberados após o almoço, a partir das 13h."
        : "Confirmação pendente: envie assim que possível.";
  const weekStartHour = 7,
    weekEndHour = 20,
    weekHourHeight = 116,
    weekHours = Array.from(
      { length: weekEndHour - weekStartHour + 1 },
      (_, index) => weekStartHour + index,
    ),
    appointmentMinute = (time?: string) => {
      const [hour, minute] = String(time || "").split(":").map(Number);
      return Number.isFinite(hour) && Number.isFinite(minute)
        ? hour * 60 + minute
        : weekStartHour * 60;
    },
    visibleWeekDays = calendarDays.filter(
      (day) => day.getDay() !== 0 && (showSaturday || day.getDay() !== 6),
    ),
    appointmentKindLabel = (appointment: Appt) => {
      if (isEmployeeAbsence(appointment)) return "Ausente";
      if (appointment.type === "revisao") return "Revisão 30 dias";
      if (appointment.type === "retorno") return "Retorno";
      if (appointment.type === "garantia") return "Garantia";
      if (appointment.approvedFromSchedule && appointment.status === "servico" && appointment.serviceScheduled && !appointment.inProgress)
        return "Serviço aprovado · " + appointmentServiceTypeLabel(appointment);
      if (appointment.serviceScheduled) return appointmentServiceTypeLabel(appointment);
      if (appointment.status === "avaliou") return "Orçamento";
      if (appointment.status === "servico") return appointmentServiceTypeLabel(appointment);
      return "Agendamento";
    };
  const weeklyProgressLabel = (appointment: Appt) => {
      if (appointment.budget?.processStatus === "Finalizado")
        return "Finalizado";
      if (appointment.status === "faltou") return "Faltou";
      // Um serviço aprovado para uma data futura não é veículo em andamento.
      // Ele só recebe esse status quando a recepção confirma a entrada física.
      if (appointment.inProgress)
        return "Em andamento";
      return "";
    },
    weeklyBudgetTypeLabel = (appointment: Appt) => {
      if (
        appointment.type === "revisao" ||
        appointment.type === "retorno" ||
        appointment.type === "garantia"
      )
        return "";
      const scheduledTypeLabels: Record<string, string> = {
        gabaritagem: "Avaliação gabaritagem",
        pecas: "Avaliação Peças Suspensão",
        alinhamento_3d: "Alinhamento 3D",
        alinhamento_3d_gabaritagem: "Alinhamento 3D e avaliação gabaritagem",
        alinhamento_balanceamento: "Alinhamento e balanceamento",
        alinhamento_balanceamento_suspensao: "Alinhamento, balanceamento e suspensão",
        alinhamento_balanceamento_montagem: "Alinhamento, balanceamento e montagem",
        servicos: "Orçamento: serviços",
      };
      if (appointment.appointmentServiceType)
        return scheduledTypeLabels[appointment.appointmentServiceType] ?? "";
      const budget = appointment.budget;
      if (!budget) return "";
      const selectedNames = (budget.selectedServices ?? [])
          .map((index) => SERVICES[index]?.[0] ?? "")
          .filter(Boolean),
        manualServices = budget.manualServices ?? [],
        manualNames = manualServices
          .map((service: any) => String(service?.name ?? "").trim())
          .filter(Boolean),
        serviceNames = [...selectedNames, ...manualNames],
        hasGabaritagem =
          (budget.selectedServices ?? []).some((index) => index >= 10) ||
          manualServices.some(isGabaritagemManualService),
        hasParts = (budget.parts ?? []).some(
          (part: any) =>
            String(part?.item ?? part?.name ?? "").trim() &&
            Number(part?.qty ?? 1) > 0,
        ),
        onlyAlignmentAndBalance =
          serviceNames.length > 0 &&
          serviceNames.every((name) =>
            /alinhamento de direção|balanceamento/i.test(name),
          );
      if (hasGabaritagem) return "Avaliação gabaritagem";
      if (hasParts) return "Orçamento: peças";
      if (onlyAlignmentAndBalance) return "Alinhamento e balanceamento";
      if (serviceNames.length) return "Orçamento: serviços";
      return "";
    },
    teamAgendaDate = (() => {
      const next = new Date(today);
      if (next.getDay() === 5) {
        const saturday = new Date(next);
        saturday.setDate(next.getDate() + 1);
        const hasSaturdayAppointments = calendarAppointments.some(
          (appointment) =>
            !isEmployeeAbsence(appointment) &&
            appointment.date === iso(saturday),
        );
        next.setDate(next.getDate() + (hasSaturdayAppointments ? 1 : 3));
      } else if (next.getDay() === 6) {
        next.setDate(next.getDate() + 2);
      } else if (next.getDay() === 0) {
        next.setDate(next.getDate() + 1);
      } else {
        next.setDate(next.getDate() + 1);
      }
      return next;
    })(),
    teamAgendaRows = calendarAppointments
      .filter(
        (appointment) =>
          !isEmployeeAbsence(appointment) &&
          appointment.date === iso(teamAgendaDate),
      )
      .sort(
        (first, second) =>
          first.time.localeCompare(second.time) ||
          first.client.localeCompare(second.client, "pt-BR"),
      ),
    teamAgendaLabel = teamAgendaDate.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
    }),
    teamAgendaMessage = [
      `*AGENDA MONOCENTER - ${teamAgendaDate
        .toLocaleDateString("pt-BR", {
          weekday: "long",
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
        })
        .toLocaleUpperCase("pt-BR")}*`,
      "",
      ...(teamAgendaRows.length
        ? teamAgendaRows.map((appointment) =>
            [
              `*${appointment.time} - ${appointment.client}*`,
              `${appointment.vehicle || "Veículo não informado"}${appointment.plate ? ` - ${appointment.plate}` : ""}`,
              `Situação: ${weeklyProgressLabel(appointment) || appointmentKindLabel(appointment)}`,
              weeklyBudgetTypeLabel(appointment)
                ? `Tipo: ${weeklyBudgetTypeLabel(appointment)}`
                : "",
              appointment.note
                ? `Relato do cliente: ${appointment.note}`
                : "",
              appointment.internalNote
                ? `Observação interna: ${appointment.internalNote}`
                : "",
            ]
              .filter(Boolean)
              .join("\n"),
          )
        : ["Nenhum agendamento para este dia."]),
    ].join("\n\n");
  const move = (n: number) => {
      if (mode === "mes") {
        const next = new Date(cursor.getFullYear(), cursor.getMonth() + n, 1);
        setCursor(next);
        setDate(iso(next));
        return;
      }
      const next = new Date(date + "T12:00:00");
      next.setDate(next.getDate() + n * (mode === "semana" ? 7 : 1));
      setDate(iso(next));
      setCursor(new Date(next.getFullYear(), next.getMonth(), 1));
    },
    printCalendar = () => {
      printWithTemporaryPage("print-calendar-page", "size:A4 landscape;margin:0", 60);
    },
    changeMode = (value: "dia" | "semana" | "mes") => {
      setMode(value);
      const chosen = new Date(date + "T12:00:00");
      setCursor(new Date(chosen.getFullYear(), chosen.getMonth(), 1));
    };
  return (
    <section className="agenda">
      <style>{`
        .agenda-grid-semana{grid-template-columns:minmax(0,1fr) 430px!important;align-items:stretch}
        .agenda-grid-semana>.calendar,.agenda-grid-semana>.day{align-self:stretch;margin-top:0}
        .agenda-grid-semana>.day{position:relative;top:auto;height:auto;max-height:none;overflow-y:visible}
        .calendar-semana{overflow-x:auto!important;padding:0!important}
        .week-timeline{min-width:760px;overflow:hidden;border-radius:11px}
        .week-timeline-head{display:grid!important;grid-template-columns:54px repeat(var(--week-days),minmax(100px,1fr));position:sticky;top:0;z-index:5;height:96px!important;min-height:96px!important;overflow:visible!important;border-bottom:1px solid #cfd8e3;background:#fff}
        .week-time-zone{display:flex;align-items:flex-end;justify-content:center;padding:0 4px 9px;color:#64748b;font-size:9px;font-weight:800}
        .week-timeline-head button{display:flex!important;height:96px!important;min-height:96px!important;min-width:0;overflow:visible!important;border:0!important;border-left:1px solid #e1e7ee!important;border-radius:0!important;padding:5px 3px 8px!important;background:#fff!important;flex-direction:column;align-items:center;justify-content:center;gap:3px;color:#172033!important}
        .week-timeline-head button small{text-transform:uppercase;font-size:9px;font-weight:800}
        .week-timeline-head button b{display:grid;width:34px;height:34px;place-items:center;border-radius:50%;font-size:20px}
        .week-timeline-head button.today b{background:#2563eb;color:#fff}
        .week-timeline-head button.selected:not(.today){background:#fff6f6!important}
        .week-timeline-head button em{display:block!important;position:static!important;max-width:calc(100% - 8px);min-height:20px;max-height:none!important;overflow:visible!important;transform:none!important;color:#c51d25;font-size:8px;font-style:normal;font-weight:900;line-height:1.15;text-align:center;text-overflow:clip!important;white-space:normal!important;overflow-wrap:anywhere}
        .week-timeline-head button.holiday{background:#fff0f2!important;box-shadow:inset 0 -4px #d71920}.week-timeline-head button.holiday small,.week-timeline-head button.holiday em{color:#a50f18!important;font-weight:900}.week-timeline-head button.holiday b{color:#a50f18}.week-timeline-head button.holiday.today b{background:#d71920;color:#fff}.week-timeline-head button.holiday.selected{outline:2px solid #d71920;outline-offset:-2px}
        .week-timeline-body{position:relative!important;min-width:760px;background:repeating-linear-gradient(to bottom,transparent 0,transparent 115px,#dbe3ec 115px,#dbe3ec 116px)}
        .week-time-column{position:absolute!important;inset:0 auto 0 0;width:54px;background:#fff}
        .week-time-column span{position:absolute!important;right:8px;z-index:2;padding:0 2px;transform:translateY(-50%);background:#fff;color:#475569;font-size:10px;line-height:1}
        .week-day-columns{display:grid!important;height:100%;margin-left:54px;grid-template-columns:repeat(var(--week-days),minmax(100px,1fr))}
        .week-day-column{position:relative!important;min-width:0;border-left:1px solid #dbe3ec;cursor:pointer}
        .week-day-column.selected{background:rgba(227,27,35,.025);box-shadow:inset 0 0 0 2px rgba(227,27,35,.45)}
        .week-day-column.holiday{background:rgba(215,25,32,.065)!important}.week-day-column.holiday.selected{background:rgba(215,25,32,.10)!important;box-shadow:inset 0 0 0 2px #d71920}
        .week-appointment{display:grid!important;position:absolute!important;right:4px;left:4px;z-index:3;min-height:64px;max-height:66px;overflow:hidden;border-left:4px solid #e31b23;border-radius:5px;padding:5px 6px;background:#fff0f0;align-content:start;grid-template-columns:auto minmax(0,1fr) auto;gap:2px 5px;color:#172033;font-size:9px;line-height:1.15;text-align:left;box-shadow:0 1px 3px rgba(15,23,42,.12)}
        .week-appointment>b{font-size:9px;white-space:nowrap}.week-appointment>strong{min-width:0;overflow:hidden;font-size:11px;text-overflow:ellipsis;white-space:nowrap}.week-appointment>small{grid-column:1/-1;min-width:0;overflow:hidden;color:#526274;font-size:9px;font-weight:700;text-overflow:ellipsis;white-space:nowrap}.week-appointment>i{color:#087d47;font-style:normal;font-weight:900}
        .week-appointment>.week-appointment-status{color:#334155;font-size:8px;font-weight:900;letter-spacing:.03em;text-transform:uppercase}.week-appointment>.status-finalizado{color:#087d47}.week-appointment>.status-faltou{color:#c51d25}.week-appointment>.status-em-andamento{color:#1d4ed8}
        .week-appointment>.week-budget-type{color:#7c2d12;font-size:8px;font-weight:900;text-transform:uppercase}
        .week-appointment>.week-internal-note-indicator{position:absolute;right:3px;bottom:2px;z-index:2;width:auto;max-width:calc(100% - 8px);padding:1px 3px;border-radius:3px;background:#fff4cc;color:#7a4b00;font-size:8px;font-weight:900;line-height:1.1;text-transform:uppercase;white-space:nowrap}
        .app.dark .week-appointment>.week-internal-note-indicator{background:#493713;color:#ffe29a}
        .week-appointment.block,.days span.block,.day article.absence{border-color:#d18a00!important;border-left:5px solid #d18a00!important;background:rgb(255,232,124)!important;color:#4a3300!important;box-shadow:inset 0 0 0 1px #e1a900,0 2px 7px rgba(122,75,0,.22)!important}
        .week-appointment.block>small,.day article.absence p,.day article.absence span>small,.day article.absence time>small{color:#704600!important}.day article.absence time>small{font-weight:900}
        .day article time .agenda-finalized-time{display:block;margin-top:5px;color:#14713a!important;font-size:10px;font-weight:900;line-height:1.1;white-space:nowrap}
        .week-appointment.block,.days span.block{cursor:pointer!important}.week-appointment.block>.absence-label{grid-column:1/-1;color:#704600!important;font-size:8px;font-weight:900;text-transform:uppercase}.week-appointment.block>.absence-person{grid-column:1/-1;padding-right:16px;color:#3f2c00;font-size:11px}.week-appointment.block>.absence-details{grid-column:1/-1;color:#704600!important;font-size:8px}.week-appointment.block>.absence-edit-icon{position:absolute;top:4px;right:5px;color:#704600;font-size:12px;font-style:normal}
        .app.dark .week-appointment.block,.app.dark .days span.block,.app.dark .day article.absence{background:rgb(255,232,124)!important;color:#3f2c00!important}
        .day article .appointment-service-type{display:block;margin-top:3px;color:#7c2d12;font-size:10px;font-weight:900;text-transform:uppercase}
        .day article .appointment-delivery-forecast{display:block;width:max-content;max-width:100%;margin-top:5px;padding:3px 7px;border:1px solid #d9a600;border-radius:999px;background:#fff7d6;color:#6f5200;font-size:10px;font-weight:900;line-height:1.2;overflow-wrap:anywhere}.app.dark .day article .appointment-delivery-forecast{background:#4a3911;color:#ffe7a4;border-color:#95751a}
        .days>button.holiday{border-color:#e88b91!important;background:#fff0f2!important;box-shadow:inset 0 0 0 2px #efb2b6!important}.days>button.holiday>b,.days>button.holiday>em{color:#a50f18!important;font-weight:900}.days>button.holiday.selected{border-color:#d71920!important;background:#ffe4e7!important;box-shadow:inset 0 0 0 3px #d71920!important}.app.dark .days>button.holiday,.app.dark .week-timeline-head button.holiday{background:#4a171b!important;color:#fff!important}.app.dark .week-day-column.holiday{background:rgba(215,25,32,.16)!important}
        .day article .appointment-internal-note{display:block;margin-top:6px;padding:6px 7px;border-left:3px solid #d98b00;border-radius:5px;background:#fff4cc;color:#5d3b00!important;font-size:10px!important;line-height:1.35;overflow-wrap:anywhere;white-space:pre-wrap}
        .day article .appointment-internal-note b{font-weight:900}
        .day article .appointment-customer-note{display:block;white-space:pre-wrap}
        .day article .appointment-attendance-log{margin-top:6px;min-width:0}
        .day article > .appointment-actions{grid-column:1/-1;display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));grid-auto-rows:minmax(42px,auto);gap:7px;align-items:stretch;justify-items:stretch;width:100%;min-width:0;margin-top:6px;text-align:center}
        .day article > .appointment-actions > button{display:flex;align-items:center;justify-content:center;box-sizing:border-box;width:100%;min-width:0;min-height:42px;height:100%;margin:0!important;padding:8px 7px;white-space:normal!important;overflow-wrap:anywhere;text-align:center;line-height:1.3}
        .day article > .appointment-actions > .appointment-action-wide,.day article > .appointment-actions > .evaluation-worksheet-button{grid-column:1/-1}
        .day article > .appointment-actions > .pre-attendance-button:not(.evaluation-worksheet-button) + .evaluation-worksheet-button{grid-column:auto}
        .day article .appointment-attendance-log>summary{display:list-item;width:fit-content;max-width:100%;box-sizing:border-box;cursor:pointer;border:1px solid #a7b4c5;border-radius:6px;background:rgba(255,255,255,.68);color:#334155;padding:5px 9px;font-size:11px;font-weight:800;line-height:1.4}
        .day article .appointment-attendance-log>summary:focus-visible{outline:2px solid #2563eb;outline-offset:2px}
        .day article .appointment-attendance-log-entries{padding:5px 0 0;display:grid;gap:3px}
        .app.dark .day article .appointment-attendance-log>summary{background:#263548;color:#e2e8f0;border-color:#64748b}
        .app.dark .day article .appointment-internal-note{background:#493713;color:#ffe29a!important}
        .week-appointment.avaliou,.days span.avaliou,.day article.avaliou{border-left-color:var(--status-orcamento,#d6a000);background:color-mix(in srgb,var(--status-orcamento,#d6a000) 15%,white)}.week-appointment.inprogress,.days span.inprogress,.day article.inprogress,.days span.agendado,.day article.agendado{border-left-color:var(--status-agendado,#2563eb);background:color-mix(in srgb,var(--status-agendado,#2563eb) 12%,white)}.week-appointment.conference,.days span.conference,.day article.conference{border-left-color:var(--status-conferencia,#6d28d9);background:color-mix(in srgb,var(--status-conferencia,#6d28d9) 12%,white)}.week-appointment.block{border-left-color:#64748b;background:#edf1f5}.week-appointment.garantia{border-left-color:#b45309;background:#fff1e5}.week-appointment.completed,.days span.completed,.day article.completed{border-left-color:var(--status-finalizado,#0891b2);background:color-mix(in srgb,var(--status-finalizado,#0891b2) 16%,white);color:#164e63}.week-appointment.vehicle-in-shop{border-right:4px solid #009c9c}
        .week-appointment.servico,.days span.servico,.day article.servico{border-color:var(--status-servico,#159447)!important;border-left-color:var(--status-servico,#159447)!important;background:color-mix(in srgb,var(--status-servico,#159447) 13%,white)!important;color:#14532d!important}
        .week-appointment.revisao,.days span.revisao,.day article.revisao{border-color:var(--status-revisao,#9b5de5)!important;border-left-color:var(--status-revisao,#9b5de5)!important;background:color-mix(in srgb,var(--status-revisao,#9b5de5) 14%,white)!important;color:#4c1d75!important}
        .week-appointment.retorno,.days span.retorno,.day article.retorno{border-color:var(--status-retorno,#f97316)!important;border-left-color:var(--status-retorno,#f97316)!important;background:color-mix(in srgb,var(--status-retorno,#f97316) 13%,white)!important;color:#7c2d12!important}
        .week-appointment.orcamento,.days span.orcamento,.day article.orcamento{border-color:var(--status-orcamento,#d6a000)!important;border-left-color:var(--status-orcamento,#d6a000)!important;background:color-mix(in srgb,var(--status-orcamento,#d6a000) 14%,white)!important;color:#713f12!important}
        .week-appointment.gabaritagem,.days span.gabaritagem,.day article.gabaritagem{border-color:var(--status-gabaritagem,#db2777)!important;border-left-color:var(--status-gabaritagem,#db2777)!important;background:color-mix(in srgb,var(--status-gabaritagem,#db2777) 13%,white)!important;color:#831843!important}
        .week-appointment.alinhamento-balanceamento,.days span.alinhamento-balanceamento,.day article.alinhamento-balanceamento{border-color:var(--status-alinhamento,#0891b2)!important;border-left-color:var(--status-alinhamento,#0891b2)!important;background:color-mix(in srgb,var(--status-alinhamento,#0891b2) 13%,white)!important;color:#164e63!important}
        .week-appointment.scheduled-service,.days span.scheduled-service,.day article.scheduled-service{border-color:var(--status-agendado,#2563eb)!important;border-left-color:var(--status-agendado,#2563eb)!important;background:color-mix(in srgb,var(--status-agendado,#2563eb) 11%,white)!important;color:#1e3a8a!important}
        .dot.approved-dot{background:var(--status-servico,#159447)}.dot.review-dot{background:var(--status-revisao,#9b5de5)}.dot.return-dot{background:var(--status-retorno,#f97316)}.dot.quote-dot{background:var(--status-orcamento,#d6a000)}.dot.gabaritagem-dot{background:var(--status-gabaritagem,#db2777)}.dot.alignment-dot{background:var(--status-alinhamento,#0891b2)}.dot.conference-dot{background:var(--status-conferencia,#6d28d9)}.dot.red{background:var(--status-faltou,#d71920)}.dot.yellow{background:var(--status-orcamento,#d6a000)}.dot.completed{background:var(--status-finalizado,#0891b2)}.dot.scheduled-service-dot{background:var(--status-agendado,#2563eb)}
        .week-appointment.faltou,.days span.faltou,.day article.faltou{border-color:var(--status-faltou,#d71920)!important;border-left:5px solid var(--status-faltou,#d71920)!important;background:color-mix(in srgb,var(--status-faltou,#d71920) 13%,white)!important;color:#7f1d1d!important;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--status-faltou,#d71920) 42%,white)!important}.day article.faltou p,.day article.faltou span>small{color:#8f1f27!important}.day article.faltou .appointment-stage{display:inline-flex;width:max-content;margin-top:5px;border-radius:999px;padding:3px 8px;background:var(--status-faltou,#d71920)!important;color:#fff!important;font-weight:900}.appointment-actions .no-show-action{border-color:var(--status-faltou,#d71920);background:#fff1f2;color:#b30f19}.appointment-actions .no-show-action.undo{border-color:#64748b;background:#f1f5f9;color:#334155}.day article .open-quote-badge{display:inline-flex;width:max-content;margin-top:4px;padding:3px 8px;border-radius:999px;background:var(--status-orcamento,#9a7200);color:#fff!important;font-size:9px;font-weight:900;letter-spacing:.2px}
        .app.dark .week-appointment.faltou,.app.dark .days span.faltou,.app.dark .day article.faltou{background:color-mix(in srgb,var(--status-faltou,#d71920) 32%,#111)!important;color:#fff!important}.app.dark .day article.faltou p,.app.dark .day article.faltou span>small{color:#ffd7da!important}
        .week-appointment.review-30-days.completed,.days span.review-30-days.completed,.day article.review-30-days.completed{border-left-color:#7c3aed!important;background:#f4efff!important;color:#312e81!important;box-shadow:inset 0 0 0 1px #c4b5fd!important}.day article.review-30-days.completed p,.day article.review-30-days.completed span>small{color:#4c3a76!important}.app.dark .week-appointment.review-30-days.completed,.app.dark .days span.review-30-days.completed,.app.dark .day article.review-30-days.completed{border-left-color:#a78bfa!important;background:#f4efff!important;color:#312e81!important;box-shadow:inset 0 0 0 1px #c4b5fd!important}
        .team-agenda-reminder{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 10px;padding:10px 12px;border:1px solid #b8d5ff;border-radius:9px;background:#eef6ff}.team-agenda-reminder span{display:grid;gap:2px}.team-agenda-reminder small{color:#2563eb;font-size:10px;font-weight:900;text-transform:uppercase}.team-agenda-reminder b{font-size:13px;text-transform:capitalize}.team-agenda-reminder em{color:#526274;font-size:11px;font-style:normal}.team-agenda-reminder button{flex:0 0 auto;border:0;border-radius:7px;padding:8px 10px;background:#16864b;color:#fff;font-size:11px;font-weight:900}
        .confirmation-toggle{border-color:#d99718!important;background:#fff8e5!important;color:#754800!important;font-weight:900}.confirmation-reminders{display:grid;gap:8px;margin:0 0 12px;padding:11px;border:1px solid #f2c46d;border-radius:10px;background:#fff9eb}.confirmation-reminders>header{display:flex;align-items:start;justify-content:space-between;gap:8px}.confirmation-reminders>header b{display:block;color:#774500;font-size:13px}.confirmation-reminders>header small{display:block;margin-top:2px;color:#8a5a13;font-size:10px;font-weight:800}.confirmation-reminder{display:grid;grid-template-columns:auto minmax(0,1fr) auto;align-items:center;gap:9px;padding:9px;border:1px solid #f0d69c;border-radius:8px;background:#fff}.confirmation-reminder.overdue{border-color:#e78c93;background:#fff1f2;box-shadow:inset 4px 0 #cf2028}.confirmation-reminder.overdue time{background:#ffe1e3;color:#9e1720}.confirmation-reminder.overdue span b{color:#971720}.confirmation-reminder time{display:grid;min-width:44px;place-items:center;border-radius:6px;padding:5px;background:#fff1c9;color:#754800;font-size:13px;font-weight:900}.confirmation-reminder span{display:grid;min-width:0;gap:2px}.confirmation-reminder span b{overflow:hidden;font-size:12px;text-overflow:ellipsis;white-space:nowrap}.confirmation-reminder span small{overflow:hidden;color:#64748b;font-size:10px;text-overflow:ellipsis;white-space:nowrap}.confirmation-reminder button{border:0;border-radius:7px;padding:8px 9px;background:#172b44;color:#fff;font-size:10px;font-weight:900;cursor:pointer}.app.dark .confirmation-toggle{background:#5a4214!important;border-color:#80601f!important;color:#ffeca9!important}.app.dark .confirmation-reminders{background:#3d3015;border-color:#80601f}.app.dark .confirmation-reminder{background:#1b2632;border-color:#685324}.app.dark .confirmation-reminder.overdue{background:#451d23;border-color:#94414a}.app.dark .confirmation-reminder time{background:#5a4214;color:#ffeca9}@media(max-width:680px){.confirmation-reminder{grid-template-columns:auto minmax(0,1fr)}.confirmation-reminder button{grid-column:1/-1;width:100%}}
        .appointment-history-search{position:relative;margin:0 0 14px;border:1px solid #c8d3df;border-radius:12px;background:var(--card,#fff);box-shadow:0 5px 16px rgba(15,23,42,.06)}.appointment-history-search>label{display:grid;grid-template-columns:auto minmax(240px,1fr) auto;align-items:center;gap:10px;padding:12px 14px}.appointment-history-search>label>b{font-size:13px;white-space:nowrap}.appointment-history-search input{width:100%;box-sizing:border-box;border:1px solid #9fb0c3;border-radius:8px;padding:10px 12px;background:var(--card,#fff);color:inherit;font-size:14px}.appointment-history-search .clear-search{border:0;background:transparent;color:#b3151d;font-weight:900;cursor:pointer}.appointment-search-hint{display:block;padding:0 14px 12px;color:#64748b;font-size:11px}.appointment-search-results{display:grid;gap:8px;max-height:430px;overflow:auto;padding:0 12px 12px}.appointment-search-results>header{display:flex;justify-content:space-between;gap:10px;padding:8px 2px;color:#526274;font-size:12px}.appointment-search-result{display:grid;grid-template-columns:105px minmax(190px,1.2fr) minmax(180px,1fr) auto;align-items:center;gap:12px;padding:11px 12px;border:1px solid #d9e1ea;border-left:5px solid #df1823;border-radius:9px;background:#fff}.appointment-search-result time{display:grid;gap:2px;font-size:12px}.appointment-search-result time b{font-size:14px}.appointment-search-result .result-client,.appointment-search-result .result-vehicle{display:grid;gap:3px;min-width:0}.appointment-search-result strong,.appointment-search-result span{overflow-wrap:anywhere}.appointment-search-result small{color:#64748b}.appointment-search-result .result-plate{font-weight:900;letter-spacing:.04em}.appointment-search-result .result-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:7px}.appointment-search-result .result-actions button{border:1px solid #bac6d4;border-radius:7px;padding:8px 10px;background:#fff;font-size:11px;font-weight:900;cursor:pointer}.appointment-search-result .result-actions .primary{border-color:#16864b;background:#16864b;color:#fff}.appointment-search-empty{margin:0;padding:14px;border:1px dashed #c8d3df;border-radius:8px;color:#64748b;text-align:center}.dark .appointment-search-result{background:#172231}.dark .appointment-search-result .result-actions button{background:#223044;color:#fff}
        .calendar-print-controls{display:flex;align-items:center;gap:6px}.calendar-print-controls select{min-width:92px}.calendar-print-controls button{border-color:#172b44!important;background:#172b44!important;color:#fff!important}.calendar-print-sheet{display:none}
        @media print{
          @page{size:A4 landscape;margin:0}
          html:has(body.print-calendar-page),body.print-calendar-page{width:297mm!important;height:210mm!important;margin:0!important;padding:0!important;overflow:hidden!important;background:#fff!important;color:#111!important}
          body.print-calendar-page *{visibility:hidden!important}
          body.print-calendar-page .app,body.print-calendar-page main{display:block!important;width:0!important;height:0!important;min-height:0!important;margin:0!important;padding:0!important;overflow:visible!important}
          body.print-calendar-page .app>aside,body.print-calendar-page main>header{display:none!important}
          body.print-calendar-page .agenda{position:static!important;width:0!important;height:0!important;min-height:0!important;margin:0!important;padding:0!important;overflow:visible!important}
          body.print-calendar-page .agenda>*:not(.calendar-print-sheet):not(style){display:none!important}
          body.print-calendar-page .calendar-print-sheet,body.print-calendar-page .calendar-print-sheet *{visibility:visible!important}
          body.print-calendar-page .calendar-print-sheet{display:block!important;position:fixed!important;z-index:999999;inset:0!important;width:297mm!important;height:210mm!important;box-sizing:border-box;padding:7mm 8mm 6mm!important;overflow:hidden!important;background:#fff!important;color:#111!important;font-family:Arial,sans-serif;-webkit-print-color-adjust:exact;print-color-adjust:exact}
          .calendar-print-header{display:flex!important;align-items:flex-end;justify-content:space-between;padding-bottom:2mm;border-bottom:2px solid #d71920}.calendar-print-header span{display:grid;gap:1mm}.calendar-print-header b{font-size:17px}.calendar-print-header strong{font-size:13px}.calendar-print-header small{font-size:8px}.calendar-print-legend{display:flex!important;align-items:center;justify-content:center;flex-wrap:wrap;gap:1.5mm 3mm;margin-top:2mm;color:#344054;font-size:6.5px;font-weight:800}.calendar-print-legend span{display:flex;align-items:center;gap:1mm}.calendar-print-legend i{display:block;width:3mm;height:2mm;border-radius:.6mm;background:var(--legend-color)}
          .calendar-print-week{display:grid!important;grid-template-columns:repeat(var(--print-week-days),1fr);gap:2mm;margin-top:2mm;height:166mm}.calendar-print-day{overflow:hidden;border:1px solid #9aa7b5;border-radius:2mm}.calendar-print-day>.day-head{display:grid!important;padding:2mm;background:#172b44!important;color:#fff;text-align:center}.calendar-print-day>.day-head.holiday{background:#b3131b!important}.calendar-print-day>.day-head b{font-size:11px;text-transform:uppercase}.calendar-print-day>.day-head span{font-size:15px;font-weight:900}.calendar-print-day>.day-head small{font-size:7px}.calendar-print-day-list{display:grid;gap:1mm;padding:1.5mm}.calendar-print-entry{display:grid;grid-template-columns:10mm 1fr;gap:.8mm;padding:1.2mm;border-left:2mm solid #64748b;border-radius:1mm;background:#f5f7f9!important;font-size:7px;line-height:1.15}.calendar-print-entry>time{font-weight:900}.calendar-print-entry>span{display:grid;gap:.4mm;min-width:0}.calendar-print-entry b,.calendar-print-entry small{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.calendar-print-entry.servico{border-color:#159447;background:#e6f7ec!important}.calendar-print-entry.revisao{border-color:#9b5de5;background:#f3e8ff!important}.calendar-print-entry.retorno{border-color:#f97316;background:#fff0e5!important}.calendar-print-entry.orcamento,.calendar-print-entry.avaliou{border-color:#d6a000;background:#fff8cf!important}.calendar-print-entry.gabaritagem{border-color:#db2777;background:#fce7f3!important}.calendar-print-entry.alinhamento-balanceamento{border-color:#0891b2;background:#e6f8fb!important}.calendar-print-entry.faltou{border-color:#d71920;background:#ffe5e7!important}
          .calendar-print-month{display:grid!important;grid-template-columns:repeat(7,1fr);grid-template-rows:8mm repeat(6,28mm);margin-top:3mm;border-top:1px solid #8a96a3;border-left:1px solid #8a96a3}.calendar-print-month>strong{display:grid;place-items:center;border-right:1px solid #8a96a3;border-bottom:1px solid #8a96a3;background:#172b44!important;color:#fff;font-size:8px;text-transform:uppercase}.calendar-print-month-day{min-width:0;overflow:hidden;padding:1mm;border-right:1px solid #8a96a3;border-bottom:1px solid #8a96a3}.calendar-print-month-day.outside{background:#eef1f4!important;color:#7b8794}.calendar-print-month-day.holiday{background:#fff0f2!important}.calendar-print-month-day>.month-day-head{display:flex!important;justify-content:space-between;gap:1mm;margin-bottom:.7mm;font-size:7px}.calendar-print-month-day>.month-day-head b{font-size:10px}.calendar-print-month-day>.month-day-head em{overflow:hidden;color:#a50f18;font-size:6px;font-style:normal;font-weight:900;text-overflow:ellipsis;white-space:nowrap}.calendar-print-month-entry{display:block;overflow:hidden;margin-bottom:.5mm;padding:.5mm 1mm;border-left:1.2mm solid #64748b;border-radius:.5mm;background:#f4f6f8!important;font-size:6px;font-weight:700;line-height:1.1;text-overflow:ellipsis;white-space:nowrap}.calendar-print-month-entry.servico{border-color:#159447}.calendar-print-month-entry.revisao{border-color:#9b5de5}.calendar-print-month-entry.retorno{border-color:#f97316}.calendar-print-month-entry.orcamento,.calendar-print-month-entry.avaliou{border-color:#d6a000}.calendar-print-month-entry.gabaritagem{border-color:#db2777}.calendar-print-month-entry.alinhamento-balanceamento{border-color:#0891b2}.calendar-print-month-entry.faltou{border-color:#d71920}
        }
        @media(min-width:1600px){.agenda{max-width:1600px!important}.agenda-grid-semana{grid-template-columns:minmax(0,1fr) 460px!important}.week-time-zone,.week-timeline-head button small{font-size:10px}.week-timeline-head button b{font-size:22px}.week-appointment{font-size:10px}.week-appointment>b{font-size:10px}.week-appointment>strong{font-size:12px}.week-appointment>small{font-size:10px}.week-appointment>.week-appointment-status,.week-appointment>.week-budget-type{font-size:9px}.week-time-column span{font-size:11px}.agenda-grid-semana .day article time>b{font-size:12px}.agenda-grid-semana .day article h3{font-size:13px}.agenda-grid-semana .day article p,.agenda-grid-semana .day article span>small{font-size:10px}.agenda-grid-semana .day article .appointment-toggle{font-size:11px!important}}
        @media(max-width:1500px){.agenda-grid-semana .agenda-finalization.compact{padding:6px 7px}.agenda-grid-semana .agenda-finalization.compact>b{display:block;font-size:11px!important;line-height:1.2;letter-spacing:-.04em;white-space:nowrap!important}}
        @media(max-width:1150px){.agenda-grid-semana{grid-template-columns:minmax(0,1fr)!important}.agenda-grid-semana>.day{position:static;max-height:none}.week-timeline,.week-timeline-body{min-width:680px}.week-timeline-head{grid-template-columns:50px repeat(var(--week-days),minmax(100px,1fr))}.week-day-columns{margin-left:50px;grid-template-columns:repeat(var(--week-days),minmax(100px,1fr))}.week-time-column{width:50px}.appointment-search-result{grid-template-columns:90px minmax(170px,1fr) minmax(150px,1fr)}.appointment-search-result .result-actions{grid-column:1/-1}}
        @media(max-width:700px){
          /* No celular, a "Agenda do dia" já mostra todos os atendimentos em
             cartões completos. O mini-calendário do modo Dia repetia os mesmos
             horários em uma área estreita e os textos ficavam sobrepostos. */
          .agenda-grid-dia{display:block!important;grid-template-columns:minmax(0,1fr)!important}
          .agenda-grid-dia>.calendar{display:none!important}
          .agenda-grid-dia>.day{width:100%!important;min-width:0!important;margin-top:0!important}
          .appointment-history-search>label{grid-template-columns:1fr}.appointment-history-search>label>b{white-space:normal}.appointment-history-search .clear-search{justify-self:start}.appointment-search-result{grid-template-columns:1fr}.appointment-search-result .result-actions{grid-column:auto;justify-content:flex-start}
        }
      `}</style>
      <section className="calendar-print-sheet" aria-hidden="true">
        <div className="calendar-print-header">
          <span>
            <b>MONOCENTER · AGENDA</b>
            <small>Av. Itavuvu, 5341 · Jardim Santa Cecília · Sorocaba/SP</small>
          </span>
          <strong>
            {calendarPrintMode === "semana"
              ? `Semana de ${printWeekDays[0].toLocaleDateString("pt-BR")} a ${printWeekDays[printWeekDays.length - 1].toLocaleDateString("pt-BR")}`
              : cursor.toLocaleDateString("pt-BR", {
                  month: "long",
                  year: "numeric",
                })}
          </strong>
        </div>
        <div className="calendar-print-legend">
          <span><i style={{ "--legend-color": "#159447" } as CSSProperties} /> Serviço aprovado</span>
          <span><i style={{ "--legend-color": "#9b5de5" } as CSSProperties} /> Revisão 30 dias</span>
          <span><i style={{ "--legend-color": "#f97316" } as CSSProperties} /> Retorno</span>
          <span><i style={{ "--legend-color": "#d6a000" } as CSSProperties} /> Orçamento</span>
          <span><i style={{ "--legend-color": "#db2777" } as CSSProperties} /> Gabaritagem</span>
          <span><i style={{ "--legend-color": "#0891b2" } as CSSProperties} /> Alinhamento e balanceamento</span>
          <span><i style={{ "--legend-color": "#d71920" } as CSSProperties} /> Faltou</span>
          <span><i style={{ "--legend-color": "#2563eb" } as CSSProperties} /> Serviço agendado</span>
        </div>
        {calendarPrintMode === "semana" ? (
          <div className="calendar-print-week" style={{ "--print-week-days": printWeekDays.length } as CSSProperties}>
            {printWeekDays.map((day) => {
              const dayIso = iso(day),
                holiday = holidays.find((item: any) => item.date === dayIso),
                dayAppointments = calendarAppointments
                  .filter((appointment) => appointment.date === dayIso)
                  .sort((first, second) =>
                    first.time.localeCompare(second.time),
                  );
              return (
                <article className="calendar-print-day" key={`print-${dayIso}`}>
                  <div className={`day-head${holiday ? " holiday" : ""}`}>
                    <b>{day.toLocaleDateString("pt-BR", { weekday: "long" })}</b>
                    <span>{day.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })}</span>
                    {holiday && <small>{holiday.name}</small>}
                  </div>
                  <div className="calendar-print-day-list">
                    {dayAppointments.map((appointment) => (
                      <div
                        className={`calendar-print-entry ${apptClass(appointment)}`}
                        key={`print-week-${appointment.id}`}
                      >
                        <time>{appointment.time}</time>
                        <span>
                          <b>{isEmployeeAbsence(appointment) ? `Funcionário ausente · ${employeeAbsenceName(appointment)}` : appointment.client}</b>
                          <small>
                            {isEmployeeAbsence(appointment)
                              ? employeeAbsencePeriod(appointment)
                              : `${appointment.vehicle || "Veículo não informado"} · ${appointment.plate || "Sem placa"}`}
                          </small>
                          {!isEmployeeAbsence(appointment) && (
                            <small>{appointmentKindLabel(appointment)}</small>
                          )}
                        </span>
                      </div>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="calendar-print-month">
            {["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map((label) => (
              <strong key={label}>{label}</strong>
            ))}
            {printMonthDays.map((day) => {
              const dayIso = iso(day),
                holiday = holidays.find((item: any) => item.date === dayIso),
                dayAppointments = calendarAppointments
                  .filter((appointment) => appointment.date === dayIso)
                  .sort((first, second) =>
                    first.time.localeCompare(second.time),
                  );
              return (
                <article
                  className={`calendar-print-month-day${day.getMonth() !== cursor.getMonth() ? " outside" : ""}${holiday ? " holiday" : ""}`}
                  key={`print-month-${dayIso}`}
                >
                  <div className="month-day-head">
                    <b>{day.getDate()}</b>
                    {holiday && <em>{holiday.name}</em>}
                  </div>
                  {dayAppointments.slice(0, 6).map((appointment) => (
                    <span
                      className={`calendar-print-month-entry ${apptClass(appointment)}`}
                      key={`print-month-entry-${appointment.id}`}
                    >
                      {appointment.time} · {isEmployeeAbsence(appointment) ? employeeAbsenceName(appointment) : appointment.client}
                    </span>
                  ))}
                  {dayAppointments.length > 6 && (
                    <span className="calendar-print-month-entry">
                      + {dayAppointments.length - 6} agendamentos
                    </span>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
      <div className="agenda-brand">
        <b>Agenda Monocenter</b>
        <span>
          <i className="dot yellow" /> Aguardando orçamento{" "}
          <i className="dot approved-dot" /> Serviço aprovado{" "}
          <i className="dot conference-dot" /> Conferência{" "}
          <i className="dot red" /> Faltou <i className="dot return-dot" /> Retorno{" "}
          <i className="dot orange" /> Garantia <i className="dot review-dot" />{" "}
          Revisão 30 dias <i className="dot quote-dot" /> Orçamento{" "}
          <i className="dot gabaritagem-dot" /> Gabaritagem{" "}
          <i className="dot alignment-dot" /> Alinhamento e balanceamento{" "}
          <i className="dot completed" /> Concluído
          <i className="dot scheduled-service-dot" /> Serviço agendado
          <i className="shop-line" /> Na oficina
        </span>
      </div>
      <div className="agtop">
        <div>
          <button
            onClick={() => move(-1)}
            aria-label={
              mode === "mes"
                ? "Mês anterior"
                : mode === "semana"
                  ? "Semana anterior"
                  : "Dia anterior"
            }
          >
            ‹
          </button>
          <h2>{calendarTitle}</h2>
          {mode === "mes" && (
            <label className="month-picker">
              <span>Ir para o mês</span>
              <input
                type="month"
                value={`${cursor.getFullYear()}-${String(
                  cursor.getMonth() + 1,
                ).padStart(2, "0")}`}
                onChange={(e) => {
                  if (!e.target.value) return;
                  const [year, month] = e.target.value.split("-").map(Number),
                    selected = new Date(year, month - 1, 1);
                  setCursor(selected);
                  setDate(iso(selected));
                }}
                aria-label="Escolher mês e ano"
              />
            </label>
          )}
          <button
            onClick={() => move(1)}
            aria-label={
              mode === "mes"
                ? "Próximo mês"
                : mode === "semana"
                  ? "Próxima semana"
                  : "Próximo dia"
            }
          >
            ›
          </button>
          <button
            onClick={() => {
              const now = new Date();
              setCursor(new Date(now.getFullYear(), now.getMonth(), 1));
              setDate(iso(now));
            }}
          >
            Hoje
          </button>
        </div>
        <div className="calendar-actions">
          <select
            value={mode}
            onChange={(e) =>
              changeMode(e.target.value as "dia" | "semana" | "mes")
            }
            aria-label="Visualização do calendário"
          >
            <option value="dia">Dia</option>
            <option value="semana">Semana</option>
            <option value="mes">Mês</option>
          </select>
          <span className="calendar-print-controls">
            <select
              value={calendarPrintMode}
              onChange={(event) =>
                setCalendarPrintMode(
                  event.target.value as "semana" | "mes",
                )
              }
              aria-label="Período para impressão do calendário"
            >
              <option value="semana">Imprimir semana</option>
              <option value="mes">Imprimir mês</option>
            </select>
            <button type="button" onClick={printCalendar}>
              Imprimir calendário
            </button>
          </span>
          {mode === "semana" && (
            <button
              type="button"
              onClick={() => setShowSaturday((current) => !current)}
            >
              {showSaturday ? "Ocultar sábado" : "Mostrar sábado"}
            </button>
          )}
          {date === todayIso && confirmationReminders.length > 0 && (
            <button
              type="button"
              className="confirmation-toggle"
              onClick={() => setShowConfirmationReminders((current) => !current)}
              aria-expanded={showConfirmationReminders}
            >
              📩 Confirmações para amanhã ({confirmationReminders.length}) {showConfirmationReminders ? "▲" : "▼"}
            </button>
          )}
          <button onClick={() => setOpenCal(!openCal)}>
            {openCal ? "Ocultar calendário ⌃" : "Mostrar calendário ⌄"}
          </button>
          <button className="primary" onClick={add}>
            + Novo agendamento
          </button>
        </div>
      </div>
      {date === todayIso && showConfirmationReminders && confirmationReminders.length > 0 && (
        <section className="confirmation-reminders">
          <header>
            <span>
              <b>📩 Confirmações de horário para amanhã</b>
              <small>
                {confirmationReminders.length} {confirmationReminders.length === 1 ? "cliente aguarda contato" : "clientes aguardam contato"} · {confirmationWindowText}
              </small>
            </span>
          </header>
          {confirmationReminders.map((appointment) => {
            const confirmationText = withMonocenterLocation(
              withServiceTime(
                String(confirmationTemplate || "")
                  .replaceAll("{cliente}", appointment.client)
                  .replaceAll("{data}", fmt(appointment.date))
                  .replaceAll("{hora}", appointment.time)
                  .replaceAll("{veiculo}", appointment.vehicle || "veículo")
                  .replaceAll("{placa}", appointment.plate || "sem placa"),
                appointment,
              ),
            );
            return (
              <article className={`confirmation-reminder ${confirmationReminderState}`} key={appointment.id}>
                <time>{appointment.time}</time>
                <span>
                  <b>{appointment.client}</b>
                  <small>
                    {appointment.vehicle || "Veículo não informado"}
                    {appointment.plate ? ` · ${appointment.plate}` : ""}
                    {appointment.phone ? ` · ${appointment.phone}` : " · WhatsApp não informado"}
                  </small>
                </span>
                <button
                  type="button"
                  title={confirmationWindowText}
                  onClick={() => prepareConfirmation(appointment, confirmationText)}
                >
                  Preparar mensagem
                </button>
              </article>
            );
          })}
        </section>
      )}
      <div className="appointment-history-search">
        <label>
          <b>Pesquisar agendamentos</b>
          <input
            type="search"
            value={appointmentSearch}
            onChange={(event) => setAppointmentSearch(event.target.value)}
            placeholder="Digite o nome do cliente ou a placa"
            aria-label="Pesquisar agendamentos antigos por nome ou placa"
          />
          {appointmentSearch && (
            <button
              type="button"
              className="clear-search"
              onClick={() => setAppointmentSearch("")}
            >
              Limpar pesquisa
            </button>
          )}
        </label>
        {!appointmentSearchActive && (
          <small className="appointment-search-hint">
            A pesquisa consulta todo o histórico, inclusive meses anteriores. Digite pelo menos 2 caracteres.
          </small>
        )}
        {appointmentSearchActive && (
          <div className="appointment-search-results">
            <header>
              <b>Resultados encontrados</b>
              <span>{appointmentSearchResults.length}{appointmentSearchResults.length === 80 ? "+" : ""}</span>
            </header>
            {appointmentSearchResults.length === 0 ? (
              <p className="appointment-search-empty">
                Nenhum agendamento encontrado para “{appointmentSearch}”.
              </p>
            ) : (
              appointmentSearchResults.map((appointment) => {
                const evaluatedItems = Object.values(appointment.evaluation?.status ?? {})
                  .filter((state) => state && state !== "na").length;
                return (
                  <article className="appointment-search-result" key={`search-${appointment.id}`}>
                    <time>
                      <b>{fmt(appointment.date)}</b>
                      <span>{appointment.time}</span>
                      <small>{agendaStatusLabel(appointment)}</small>
                    </time>
                    <span className="result-client">
                      <strong>{appointment.client}</strong>
                      <small>{evaluatedItems ? `${evaluatedItems} itens avaliados` : "Sem avaliação registrada"}</small>
                    </span>
                    <span className="result-vehicle">
                      <strong>{appointment.vehicle || "Veículo não informado"}</strong>
                      <span className="result-plate">{appointment.plate || "SEM PLACA"}</span>
                    </span>
                    <span className="result-actions">
                      <button type="button" className="primary" onClick={() => preview(appointment)}>
                        Ver avaliação / resumo
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const selected = new Date(`${appointment.date}T12:00:00`);
                          setDate(appointment.date);
                          setCursor(new Date(selected.getFullYear(), selected.getMonth(), 1));
                          setMode("dia");
                          setOpenCal(true);
                          setExpandedAppointments((current) =>
                            current.includes(appointment.id)
                              ? current
                              : [...current, appointment.id],
                          );
                          setAppointmentSearch("");
                        }}
                      >
                        Ir para o dia
                      </button>
                    </span>
                  </article>
                );
              })
            )}
          </div>
        )}
      </div>
      <div
        className={`${openCal ? "aggrid" : "aggrid calendar-closed"} agenda-grid-${mode}`}
      >
        {openCal && (
          <div className={"calendar calendar-" + mode}>
            {mode === "semana" ? (
              <div
                className="week-timeline"
                style={{ "--week-days": visibleWeekDays.length } as any}
              >
                <div className="week-timeline-head">
                  <span className="week-time-zone">Horário</span>
                  {visibleWeekDays.map((d) => {
                    const ds = iso(d),
                      holiday = holidays.find((h: any) => h.date === ds);
                    return (
                      <button
                        type="button"
                        key={ds}
                        className={`${ds === date ? "selected" : ""}${ds === todayIso ? " today" : ""}${holiday ? " holiday" : ""}`}
                        onClick={() => setDate(ds)}
                      >
                        <small>
                          {d
                            .toLocaleDateString("pt-BR", { weekday: "short" })
                            .replace(".", "")}
                        </small>
                        <b>{d.getDate()}</b>
                        {holiday && <em title={holiday.name}>{holiday.name}</em>}
                      </button>
                    );
                  })}
                </div>
                <div
                  className="week-timeline-body"
                  style={{
                    height: `${(weekEndHour - weekStartHour) * weekHourHeight}px`,
                  }}
                >
                  <div className="week-time-column">
                    {weekHours.map((hour) => (
                      <span
                        key={hour}
                        style={{ top: `${(hour - weekStartHour) * weekHourHeight}px` }}
                      >
                        {String(hour).padStart(2, "0")}:00
                      </span>
                    ))}
                  </div>
                  <div className="week-day-columns">
                    {visibleWeekDays.map((d) => {
                      const ds = iso(d),
                        holiday = holidays.find((h: any) => h.date === ds),
                        apps = calendarAppointments.filter(
                          (appointment) => appointment.date === ds,
                        );
                      return (
                        <div
                          className={`week-day-column${ds === date ? " selected" : ""}${holiday ? " holiday" : ""}`}
                          key={ds}
                          onClick={() => setDate(ds)}
                        >
                          {[...apps]
                            .sort(
                              (first, second) =>
                                first.time.localeCompare(second.time) ||
                                first.client.localeCompare(second.client),
                            )
                            .map((a: Appt, appointmentIndex, sortedApps) => {
                            const stackedTops = sortedApps
                                .slice(0, appointmentIndex + 1)
                                .reduce<number[]>((tops, appointment, index) => {
                                  const minutes = appointmentMinute(
                                      appointment.time,
                                    ),
                                    naturalTop = Math.max(
                                      0,
                                      ((minutes - weekStartHour * 60) / 60) *
                                        weekHourHeight,
                                    ),
                                    previousTop = tops[index - 1];
                                  tops.push(
                                    index === 0
                                      ? naturalTop
                                      : Math.max(naturalTop, previousTop + 70),
                                  );
                                  return tops;
                                }, []),
                              top = stackedTops[stackedTops.length - 1] ?? 0;
                            return (
                              <span
                                className={`week-appointment ${apptClass(a)}${a.type === "revisao" && !a.reviewWithService ? " review-30-days" : ""}${a.inProgress ? " vehicle-in-shop" : ""}${a.budget?.processStatus === "Finalizado" ? " completed" : ""}${isCarriedInto(a, ds) ? " carried-over" : ""}`}
                                key={a.id}
                                role={isEmployeeAbsence(a) ? "button" : undefined}
                                tabIndex={isEmployeeAbsence(a) ? 0 : undefined}
                                onClick={(event) => {
                                  if (!isEmployeeAbsence(a)) return;
                                  event.stopPropagation();
                                  editCalendarAbsence(a);
                                }}
                                onKeyDown={(event) => {
                                  if (
                                    isEmployeeAbsence(a) &&
                                    (event.key === "Enter" || event.key === " ")
                                  ) {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    editCalendarAbsence(a);
                                  }
                                }}
                                style={{
                                  top: `${top}px`,
                                }}
                                title={
                                  isEmployeeAbsence(a)
                                    ? `${employeeAbsenceName(a)} · ${employeeAbsencePeriod(a)}${employeeAbsenceReason(a) ? ` · ${employeeAbsenceReason(a)}` : ""}`
                                    : `${a.time} · ${a.client}${a.vehicle ? ` · ${a.vehicle}` : ""}`
                                }
                              >
                                {isEmployeeAbsence(a) ? (
                                  <>
                                    <small className="absence-label">
                                      Funcionário ausente
                                    </small>
                                    <strong className="absence-person">
                                      {employeeAbsenceName(a)}
                                    </strong>
                                    <i className="absence-edit-icon" aria-hidden="true">
                                      ✎
                                    </i>
                                    <small className="absence-details">
                                      {employeeAbsencePeriod(a)}
                                      {employeeAbsenceReason(a)
                                        ? ` · ${employeeAbsenceReason(a)}`
                                        : ""}
                                    </small>
                                  </>
                                ) : (
                                  <>
                                    <b>{isCarriedInto(a, ds) ? "↳" : a.time}</b>
                                    <strong>{a.client}</strong>
                                    {a.quoteSentAt && <i>✓</i>}
                                    <small>
                                      {a.vehicle || "Veículo não informado"} ·{" "}
                                      {appointmentKindLabel(a)}
                                    </small>
                                    {weeklyProgressLabel(a) && (
                                      <small
                                        className={`week-appointment-status status-${weeklyProgressLabel(a).toLocaleLowerCase("pt-BR").replaceAll(" ", "-")}`}
                                      >
                                        {weeklyProgressLabel(a)}
                                      </small>
                                    )}
                                    {weeklyBudgetTypeLabel(a) && (
                                      <small className="week-budget-type">
                                        {weeklyBudgetTypeLabel(a)}
                                      </small>
                                    )}
                                    {a.internalNote?.trim() && (
                                      <small
                                        className="week-internal-note-indicator"
                                        title="Há uma observação interna registrada"
                                      >
                                        * Observação interna
                                      </small>
                                    )}
                                  </>
                                )}
                              </span>
                            );
                          })}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="week">
                  {weekLabels.map((x) => (
                    <b key={x}>{x}</b>
                  ))}
                </div>
                <div className="days">
                  {calendarDays.map((d) => {
                    const ds = iso(d),
                      apps = appointmentsForDate(ds),
                      holiday = holidays.find((h: any) => h.date === ds);
                    return (
                      <button
                        onClick={() => setDate(ds)}
                        className={
                          (ds === date ? "selected " : "") +
                          (mode === "mes" && d.getMonth() !== cursor.getMonth()
                            ? "muted"
                            : "") +
                          (holiday ? " holiday" : "")
                        }
                        key={ds}
                      >
                        <b>{mode === "dia" ? fmt(ds) : d.getDate()}</b>
                        {holiday && <em title={holiday.name}>● {holiday.name}</em>}
                        {apps.map((a: Appt) => (
                          <span
                            className={`${apptClass(a)}${a.type === "revisao" && !a.reviewWithService ? " review-30-days" : ""}${a.inProgress ? " vehicle-in-shop" : ""}${a.budget?.processStatus === "Finalizado" ? " completed" : ""}${isCarriedInto(a, ds) ? " carried-over" : ""}`}
                            key={a.id}
                            onClick={(event) => {
                              if (!isEmployeeAbsence(a)) return;
                              event.stopPropagation();
                              editCalendarAbsence(a);
                            }}
                            title={
                              isEmployeeAbsence(a)
                                ? "Clique para editar ou excluir esta ausência"
                                : undefined
                            }
                          >
                            {isEmployeeAbsence(a)
                              ? `FUNCIONÁRIO AUSENTE · ${employeeAbsenceName(a)} · ${employeeAbsencePeriod(a)}${employeeAbsenceReason(a) ? ` · ${employeeAbsenceReason(a)}` : ""}`
                              : `${isCarriedInto(a, ds) ? "↳ " : `${a.time} `}${a.client.split(" ")[0]}${a.quoteSentAt ? " ✓" : ""}`}
                          </span>
                        ))}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}
        <div className="day">
          <div className="dayhead">
            <span>
              <small>AGENDA DO DIA</small>
              <h2>{fmt(date)}</h2>
            </span>
            <b>
              {list.length} {list.length === 1 ? "registro" : "registros"}
            </b>
          </div>
          <div className="team-agenda-reminder">
              <span>
                <small>Mensagem para a equipe — fica disponível para atualizar e reenviar</small>
                <b>{teamAgendaLabel}</b>
                <em>
                  {teamAgendaRows.length}{" "}
                  {teamAgendaRows.length === 1
                    ? "agendamento"
                    : "agendamentos"}
                </em>
              </span>
              <button type="button" onClick={() => message(teamAgendaMessage)}>
                Atualizar e preparar WhatsApp
              </button>
          </div>
          {list.length === 0 && (
            <div className="emptyday">
              Nenhum agendamento. Clique em “Novo agendamento” para incluir.
            </div>
          )}
          {list.map((a: Appt, index: number) => {
            const expanded = expandedAppointments.includes(a.id);
            return (
              <Fragment key={a.id}>
                {isOngoingVehicle(a) &&
                  (index === 0 || !isOngoingVehicle(list[index - 1])) && (
                    <button
                      type="button"
                      className="day-group-heading ongoing"
                      onClick={() =>
                        setShowOngoingVehicles((current) => !current)
                      }
                      aria-expanded={showOngoingVehicles}
                    >
                      <span>
                        Veículos em andamento
                        <small>
                          {ongoingVehicleCount}{" "}
                          {ongoingVehicleCount === 1 ? "veículo" : "veículos"}
                        </small>
                      </span>
                      <strong>
                        {showOngoingVehicles
                          ? "Recolher ▲"
                          : "Mostrar veículos ▼"}
                      </strong>
                    </button>
                  )}
                {(!isOngoingVehicle(a) || showOngoingVehicles) && (
                  <article
                    className={`${isEmployeeAbsence(a) ? "absence" : apptClass(a)}${a.type === "revisao" && !a.reviewWithService ? " review-30-days" : ""}${a.inProgress ? " vehicle-in-shop" : ""}${a.budget?.processStatus === "Finalizado" ? " completed" : ""}${isCarriedInto(a, date) ? " carried-over" : ""}`}
                  >
                <time>
                  <b>{a.time}</b>
                  <small>
                    {isCarriedInto(a, date)
                      ? "NA OFICINA"
                      : a.budget?.processStatus === "Finalizado"
                        ? "FINALIZADO"
                        : agendaStatusLabel(a)}
                  </small>
                  {a.budget?.processStatus === "Finalizado" &&
                    a.conference?.finalizedAt && (
                      <small className="agenda-finalized-time">
                        ⬆️ {new Date(a.conference.finalizedAt).toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
                      </small>
                    )}
                  {expanded && !isEmployeeAbsence(a) && a.tech && (
                    <small className="card-tech">
                      {a.status === "avaliou" ? "Avaliado por" : "Téc."}{" "}
                      {a.tech}
                    </small>
                  )}
                  {expanded && !isEmployeeAbsence(a) && a.startedAt && (
                    <small className="card-start">Início: {a.startedAt}</small>
                  )}
                </time>
                <span>
                  <div className="appointment-heading">
                    <h3>{a.client}</h3>
                    <button
                      className="appointment-toggle"
                      onClick={() =>
                        setExpandedAppointments((current) =>
                          current.includes(a.id)
                            ? current.filter((id) => id !== a.id)
                            : [...current, a.id],
                        )
                      }
                      aria-expanded={expanded}
                      aria-label={
                        expanded
                          ? `Recolher atendimento de ${a.client}`
                          : `Ver atendimento completo de ${a.client}`
                      }
                      title={expanded ? "Recolher" : "Ver atendimento completo"}
                    >
                      {expanded ? "Recolher ▲" : "Ver detalhes ▼"}
                    </button>
                  </div>
                  <p>
                    {isEmployeeAbsence(a)
                      ? "Ausência de funcionário"
                      : a.vehicle}
                    {a.plate && (
                      <>
                        {" "}
                        · <b>{a.plate}</b>
                      </>
                    )}
                  </p>
                  {!isEmployeeAbsence(a) && weeklyBudgetTypeLabel(a) && (
                    <small className="appointment-service-type">
                      {weeklyBudgetTypeLabel(a)}
                    </small>
                  )}
                  {!isEmployeeAbsence(a) && deliveryForecast(a) && (
                    <small className="appointment-delivery-forecast">
                      Previsão de entrega: {deliveryForecast(a)}
                    </small>
                  )}
                  {isCarriedInto(a, date) && (
                    <small className="carry-over-notice">
                      ↳ Na oficina desde{" "}
                      {new Date(`${a.date}T12:00:00`).toLocaleDateString(
                        "pt-BR",
                      )}
                    </small>
                  )}
                  {a.budget?.processStatus === "Finalizado" ? (
                    <div className="agenda-finalization compact">
                      <b
                        style={{
                          display: "block",
                          fontSize: "clamp(8.5px, 0.72vw, 14px)",
                          letterSpacing: "-0.035em",
                          lineHeight: 1.2,
                          whiteSpace: "nowrap",
                        }}
                      >
                        ✓ {completedAttendanceLabel(a)}
                      </b>
                    </div>
                  ) : null}
                  {a.type === "cliente" &&
                    a.status === "avaliou" &&
                    a.quoteFollowUpDecision !== "declined" &&
                    !a.quoteSentAt &&
                    !a.serviceAppointmentId &&
                    a.budget?.processStatus !== "Finalizado" && (
                      <small className="quote-waiting">
                        {quoteWaitingLabel(a)}
                      </small>
                    )}
                  {a.type === "cliente" &&
                    a.status === "avaliou" &&
                    a.quoteFollowUpDecision !== "declined" &&
                    !a.serviceAppointmentId &&
                    a.budget?.processStatus !== "Finalizado" && (
                      <small className="open-quote-badge">
                        ORÇAMENTO EM ABERTO
                      </small>
                    )}
                  {a.quoteFollowUpDecision === "declined" && (
                    <small className="quote-waiting">
                      Cliente desistiu do serviço
                    </small>
                  )}
                  {a.quoteSentAt &&
                    a.budget?.processStatus !== "Finalizado" && (
                      <small className="quote-sent">
                        {a.status === "servico"
                          ? "✓ Orçamento aprovado"
                          : "✓ Orçamento enviado – EM ABERTO"}
                      </small>
                    )}
                  {a.budget?.processStatus !== "Finalizado" &&
                    !a.quoteSentAt &&
                    !(a.type === "cliente" && a.status === "avaliou") && (
                      <small className="appointment-stage">
                        {agendaStatusLabel(a)}
                      </small>
                    )}
                  {expanded && (
                    <div className="appointment-details">
                      {a.internalNote?.trim() && (
                        <small className="appointment-internal-note">
                          <b>OBSERVAÇÃO INTERNA:</b> {a.internalNote.trim()}
                        </small>
                      )}
                      {a.note?.trim() && (
                        <small className="appointment-customer-note">
                          <b>Relato do cliente:</b> {a.note.trim()}
                        </small>
                      )}
                      {((a.scheduledBy && a.createdAt) ||
                        a.evaluationRecordedBy ||
                        a.budgetEditedBy ||
                        a.lastEditedBy ||
                        (a.status === "faltou" && a.noShowMarkedBy) ||
                        a.quoteSentAt) && (
                        <details className="appointment-attendance-log">
                          <summary>Registro de atendimento</summary>
                          <div className="appointment-attendance-log-entries">
                              {a.scheduledBy && a.createdAt && (
                                <small className="schedule-meta">
                                  Agendado por {a.scheduledBy} em{" "}
                                  {new Date(a.createdAt).toLocaleString("pt-BR", {
                                    day: "2-digit",
                                    month: "2-digit",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </small>
                              )}
                              {a.evaluationRecordedBy && (
                                <small className="schedule-meta">
                                  Avaliação registrada no sistema por{" "}
                                  {a.evaluationRecordedBy}
                                  {a.evaluationRecordedAt
                                    ? ` em ${new Date(
                                        a.evaluationRecordedAt,
                                      ).toLocaleString("pt-BR", {
                                        day: "2-digit",
                                        month: "2-digit",
                                        hour: "2-digit",
                                        minute: "2-digit",
                                      })}`
                                    : ""}
                                </small>
                              )}
                              {a.budgetEditedBy && (
                                <small className="schedule-meta">
                                  Orçamento preenchido por {a.budgetEditedBy}
                                  {a.budgetEditedAt
                                    ? ` em ${new Date(a.budgetEditedAt).toLocaleString(
                                        "pt-BR",
                                        {
                                          day: "2-digit",
                                          month: "2-digit",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        },
                                      )}`
                                    : ""}
                                </small>
                              )}
                              {a.lastEditedBy && (
                                <small className="schedule-meta">
                                  Última edição por {a.lastEditedBy}
                                </small>
                              )}
                              {a.status === "faltou" && a.noShowMarkedBy && (
                                <small className="schedule-meta no-show-meta">
                                  Falta registrada por {a.noShowMarkedBy}
                                  {a.noShowMarkedAt
                                    ? ` em ${new Date(a.noShowMarkedAt).toLocaleString(
                                        "pt-BR",
                                        {
                                          day: "2-digit",
                                          month: "2-digit",
                                          hour: "2-digit",
                                          minute: "2-digit",
                                        },
                                      )}`
                                    : ""}
                                </small>
                              )}
                              {a.quoteSentAt && (
                                <small className="schedule-meta">
                                  Enviado em{" "}
                                  {new Date(a.quoteSentAt).toLocaleString("pt-BR", {
                                    day: "2-digit",
                                    month: "2-digit",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                  {a.quoteSentBy ? ` por ${a.quoteSentBy}` : ""}
                                </small>
                              )}
                          </div>
                        </details>
                      )}
                    </div>
                  )}
                </span>
                {expanded && (
                  <div className="appointment-actions">
                    {!isEmployeeAbsence(a) && (
                      <button
                        onClick={() =>
                          message(
                            withMonocenterLocation(
                              withServiceTime(
                                withDirectApprovedServices(String(confirmationTemplate || "")
                                  .replaceAll("{cliente}", a.client || "cliente")
                                  .replaceAll("{data}", fmt(a.date))
                                  .replaceAll("{hora}", a.time || "horário combinado")
                                  .replaceAll("{veiculo}", a.vehicle || "veículo")
                                  .replaceAll("{placa}", a.plate || "sem placa"), a),
                                a,
                              ),
                            ),
                            a.phone || "",
                            a,
                          )
                        }
                      >
                        Mensagem
                      </button>
                    )}
                    {!isEmployeeAbsence(a) && (
                      <button
                        className="summary-button"
                        onClick={() => preview(a)}
                      >
                        Visualizar resumo
                      </button>
                    )}
                    {!isEmployeeAbsence(a) &&
                      a.budget &&
                      (a.budget.processStatus === "Em andamento" ||
                        a.budget.processStatus === "Finalizado") && (
                        <button
                          className="proposal-card-action appointment-action-wide"
                          onClick={() => start(a, "proposta")}
                        >
                          Abrir proposta →
                        </button>
                      )}
                    {!isEmployeeAbsence(a) &&
                      (a.status === "agendado" ||
                        (a.serviceScheduled && a.status === "servico" && !a.inProgress)) && (
                      <button
                        className="pre-attendance-button"
                        onClick={() => printPreAttendance(a)}
                      >
                        Imprimir pré-atendimento
                      </button>
                    )}
                    {!isEmployeeAbsence(a) && (
                      <button
                        className="pre-attendance-button evaluation-worksheet-button"
                        onClick={() => printAttendanceEvaluation(a)}
                      >
                        Imprimir ficha de avaliação
                      </button>
                    )}
                    {!isEmployeeAbsence(a) &&
                      !a.inProgress &&
                      a.budget &&
                      (a.serviceScheduled ||
                        a.status === "servico" ||
                        a.status === "avaliou" ||
                        a.budget.processStatus === "Finalizado") && (
                        <button
                          className="danger appointment-action-wide"
                          onClick={() => revertApprovedService(a)}
                        >
                          {a.status === "avaliou" && !a.serviceScheduled
                            ? "Retirar da agenda — manter orçamento"
                            : "Estornar aprovação / voltar para orçamento"}
                        </button>
                      )}
                    {!isEmployeeAbsence(a) &&
                      a.inProgress &&
                      a.budget?.processStatus !== "Finalizado" && (
                        <button
                          className="vehicle-left-action appointment-action-wide"
                          onClick={() => vehicleLeft(a)}
                        >
                          Veículo saiu da oficina
                        </button>
                      )}
                    {!isEmployeeAbsence(a) &&
                      a.budget?.processStatus !== "Finalizado" &&
                      (a.status === "agendado" ||
                        a.status === "faltou" ||
                        (a.serviceScheduled && !a.inProgress)) && (
                        <button
                          className={`appointment-action-wide no-show-action${a.status === "faltou" ? " undo" : ""}`}
                          onClick={() => markNoShow(a)}
                        >
                          {a.status === "faltou"
                            ? "Desfazer falta"
                            : "Cliente faltou"}
                        </button>
                      )}
                    <button onClick={() => edit(a)}>Editar</button>
                    <button className="danger" onClick={() => remove(a)}>
                      Excluir
                    </button>
                    {!isEmployeeAbsence(a) && a.status !== "faltou" && (
                      <button className="appointment-action-wide" onClick={() => {
                        if (a.serviceScheduled && !a.inProgress && a.date > iso(new Date())) {
                          alert("Este serviço já está aprovado, mas o veículo está agendado para " + fmt(a.date) + ". A folha aprovada pode ser impressa em ‘Abrir proposta’. Quando o veículo chegar, use este botão para iniciar o serviço.");
                          return;
                        }
                        start(a);
                      }}>
                        {a.type === "revisao" && !a.review
                          ? "Abrir revisão →"
                          : a.type === "retorno" && a.status === "agendado"
                            ? "Abrir retorno →"
                            : a.type === "garantia" && a.status === "agendado"
                              ? "Abrir garantia →"
                              : a.budget?.processStatus === "Finalizado"
                                ? "Visualizar atendimento →"
                                : a.serviceScheduled && !a.inProgress
                                  ? a.date > iso(new Date())
                                    ? "Aguardando o dia do serviço"
                                    : "Iniciar serviço →"
                                  : a.status === "servico"
                                    ? "Abrir conferência →"
                                    : a.status === "avaliou"
                                      ? "Abrir orçamento →"
                                      : "Abrir atendimento →"}
                      </button>
                    )}
                  </div>
                )}
                  </article>
                )}
              </Fragment>
            );
          })}
        </div>
      </div>
      <div className="agenda-followups">
        <button className="open-quotes-alert" onClick={showOpenQuotes}>
          <span>
            <b>Orçamentos em aberto</b>
            <small>Clientes avaliados aguardando aprovação</small>
          </span>
          <strong>{openQuotesCount}</strong>
          <i>Ver clientes →</i>
        </button>
        <button className="in-progress-alert" onClick={showInProgress}>
          <span>
            <b>Veículos na oficina</b>
            <small>Aguardando avaliação, revisão ou conclusão</small>
          </span>
          <strong>{inProgressCount}</strong>
          <i>Ver veículos →</i>
        </button>
      </div>
    </section>
  );
}

function ReviewScreen({
  appointment,
  appointments,
  onBack,
  onSave,
}: any) {
  const previous = appointments.filter(
    (a: Appt) =>
      a.id !== appointment.id &&
      !isEmployeeAbsence(a) &&
      a.status === "servico" &&
      (!appointment.plate || a.plate === appointment.plate),
  );
  const saved = appointment.review as ReviewState | undefined;
  const [previousId, setPreviousId] = useState<number | undefined>(
    saved?.previousId ?? previous[0]?.id,
  );
  const [reference, setReference] = useState(
    saved?.reference ?? appointment.note ?? "",
  );
  const [checks, setChecks] = useState<Record<string, "ok" | "ajustar">>(
    saved?.checks ?? {},
  );
  const [result, setResult] = useState<ReviewState["result"]>(
    saved?.result ?? "Revisão concluída",
  );
  const [notes, setNotes] = useState(saved?.notes ?? "");
  const savedReviewer =
    saved?.reviewer === "Victor" ? "Vitor" : saved?.reviewer ?? "";
  const [reviewer, setReviewer] = useState(
    REVIEW_TECHNICIANS.includes(savedReviewer as (typeof REVIEW_TECHNICIANS)[number])
      ? savedReviewer
      : "",
  );
  const selected = previous.find((a: Appt) => a.id === previousId);
  const review: ReviewState = {
    previousId,
    reference,
    checks,
    result,
    notes,
    reviewer,
    completedAt: new Date().toLocaleString("pt-BR"),
  };
  const print = () => {
    document.body.classList.add("print-revisao");
    window.print();
    setTimeout(() => document.body.classList.remove("print-revisao"), 500);
  };
  return (
    <>
      <div className="review-banner">
        <span>
          <b>
            {appointment.reviewWithService
              ? "Revisão de 30 dias + serviço"
              : "Revisão de 30 dias — cortesia"}
          </b>
          <small>
            {appointment.reviewWithService
              ? "Faça a conferência da revisão e depois continue para incluir peças e mão de obra."
              : "Conferência direta do serviço anterior, sem nova avaliação ou orçamento."}
          </small>
        </span>
        <strong>{appointment.review ? "REVISÃO SALVA" : "AGENDADA"}</strong>
      </div>
      <div className="review-card">
        <div className="review-grid">
          <label>
            Serviço anterior
            <select
              value={previousId ?? ""}
              onChange={(e) =>
                setPreviousId(e.target.value ? +e.target.value : undefined)
              }
            >
              <option value="">Selecionar / informar manualmente</option>
              {previous.map((a: Appt) => (
                <option key={a.id} value={a.id}>
                  {new Date(a.date + "T12:00:00").toLocaleDateString("pt-BR")} ·{" "}
                  {a.vehicle} · {a.plate || "sem placa"}
                </option>
              ))}
            </select>
          </label>
          <label>
            Quem fez a revisão? *
            <select
              value={reviewer}
              onChange={(e) => setReviewer(e.target.value)}
              required
            >
              <option value="">Selecione o responsável</option>
              {REVIEW_TECHNICIANS.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          <label className="wide">
            Serviço a ser revisado / referência
            <input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="Ex.: troca de amortecedores e alinhamento"
            />
          </label>
        </div>
        <h2>Conferência da revisão</h2>
        <div className="review-checks">
          {REVIEW_ITEMS.map((item) => (
            <div key={item}>
              <b>{item}</b>
              <span>
                <button
                  className={checks[item] === "ok" ? "selected ok" : ""}
                  onClick={() => setChecks({ ...checks, [item]: "ok" })}
                >
                  ✓ Conferido
                </button>
                <button
                  className={
                    checks[item] === "ajustar" ? "selected adjust" : ""
                  }
                  onClick={() => setChecks({ ...checks, [item]: "ajustar" })}
                >
                  ! Ajustar
                </button>
              </span>
            </div>
          ))}
        </div>
        <div className="review-grid final-review">
          <label>
            Resultado
            <select
              value={result}
              onChange={(e) =>
                setResult(e.target.value as ReviewState["result"])
              }
            >
              <option>Revisão concluída</option>
              <option>Ajuste necessário</option>
              <option>Encaminhar para nova avaliação</option>
            </select>
          </label>
          <label className="wide">
            Observações finais
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Registre o que foi conferido, ajustado ou orientado ao cliente."
            />
          </label>
        </div>
        <div className="review-actions">
          <button onClick={onBack}>← Voltar à agenda</button>
          <button onClick={print}>Imprimir revisão</button>
          <button
            className="primary"
            onClick={() => {
              if (!reviewer.trim()) {
                alert(
                  "Selecione quem fez a revisão de 30 dias antes de finalizar.",
                );
                return;
              }
              onSave({ ...review, reviewer: reviewer.trim() });
            }}
          >
            {appointment.reviewWithService
              ? "Salvar revisão e continuar para avaliação →"
              : "Salvar e concluir revisão"}
          </button>
        </div>
      </div>
      <div className="review-print a4">
        <div className="a4-head">
          <DocLogo />
          <div>
            <h1>MONOCENTER ALINHAMENTO TÉCNICO</h1>
            <p>
              Av. Itavuvu, 5341 - Jd. Santa Cecília - Sorocaba/SP · WhatsApp
              (15) 99657-4741
            </p>
            <h2>RELATÓRIO DE REVISÃO DE 30 DIAS — CORTESIA</h2>
          </div>
        </div>
        <div className="a4-client">
          <span>
            <b>Cliente</b>
            {appointment.client}
          </span>
          <span>
            <b>Veículo</b>
            {appointment.vehicle || "Não informado"}
          </span>
          <span className="plate-card">
            <b>Placa</b>
            {appointment.plate || "SEM PLACA"}
          </span>
          <span>
            <b>Data da revisão</b>
            {new Date(appointment.date + "T12:00:00").toLocaleDateString(
              "pt-BR",
            )}
          </span>
        </div>
        <section className="review-reference">
          <b>Serviço anterior</b>
          <p>
            {selected
              ? `${new Date(selected.date + "T12:00:00").toLocaleDateString("pt-BR")} · ${selected.vehicle} · ${selected.plate || "sem placa"}`
              : "Referência informada manualmente"}
          </p>
          <strong>{reference || "Não informado"}</strong>
        </section>
        <h3>Itens conferidos</h3>
        <div className="review-report-list">
          {REVIEW_ITEMS.map((item) => (
            <div key={item}>
              <span>{item}</span>
              <b className={checks[item] ?? "pending"}>
                {checks[item] === "ok"
                  ? "CONFERIDO"
                  : checks[item] === "ajustar"
                    ? "AJUSTAR"
                    : "PENDENTE"}
              </b>
            </div>
          ))}
        </div>
        <section className="review-result">
          <span>
            <b>Resultado</b>
            {result}
          </span>
          <span>
            <b>Responsável</b>
            {reviewer || "Não informado"}
          </span>
        </section>
        <div className="print-notes">
          <b>Observações</b>
          <p>{notes || "Sem observações adicionais."}</p>
        </div>
      </div>
    </>
  );
}
function AttendancePreviewModal({ appointment, roundStep, close, openEntryChecklist }: any) {
  const budget = appointment.budget as BudgetState | undefined,
    evaluationRows = [...ITEMS, ...(appointment.evaluation?.custom ?? [])]
      .map((name, index) => ({
        name,
        state: appointment.evaluation?.status?.[index + 1] ?? "",
        note: appointment.evaluation?.notes?.[index + 1] ?? "",
        quoted: !!appointment.evaluation?.quoteItems?.[index + 1],
      }))
      .filter((item) => item.state && item.state !== "na"),
    evaluationStates = Object.values(
      appointment.evaluation?.status ?? {},
    ) as string[],
    evaluatedCount = evaluationStates.filter(
      (state) => state && state !== "na",
    ).length,
    attentionCount = evaluationStates.filter(
      (state) => state === "y" || state === "r",
    ).length,
    partRows = (budget?.parts ?? []).filter(
      (part: any) => String(part?.item ?? part?.name ?? "").trim(),
    ),
    selectedServiceRows = (budget?.selectedServices ?? [])
      .map((index: number) => ({
        name: SERVICES[index]?.[0] ?? "Serviço",
        quantity: Number(budget?.serviceQty?.[index] ?? 1),
        value: servicePrice(index, budget?.servicePrices, budget?.serviceCourtesy),
        courtesy: serviceIsComplimentary(index, budget?.serviceCourtesy),
      }))
      .filter((service: any) => service.quantity > 0),
    manualServiceRows = (budget?.manualServices ?? [])
      .filter((service: any) => String(service?.name ?? "").trim())
      .map((service: any) => ({
        name: service.name,
        quantity: Number(service.qty ?? 1),
        value: Number(service.value ?? 0),
        courtesy: false,
      })),
    serviceRows = [...selectedServiceRows, ...manualServiceRows],
    partsTotal = partRows.reduce(
      (total: number, part: any) =>
        total + Number(part.qty ?? 1) * saleOf(part, roundStep),
      0,
    ),
    servicesTotal = serviceRows.reduce(
      (total: number, service: any) =>
        total +
        (service.courtesy ? 0 : service.quantity * Number(service.value ?? 0)),
      0,
    ),
    conferenceChecks = Object.values(
      appointment.conference?.checks ?? {},
    ).filter(Boolean).length,
    serviceTypeLabels: Record<string, string> = {
      gabaritagem: "Avaliação gabaritagem",
      pecas: "Avaliação Peças Suspensão",
      alinhamento_3d: "Alinhamento 3D",
      alinhamento_3d_gabaritagem: "Alinhamento 3D e avaliação gabaritagem",
      alinhamento_balanceamento: "Alinhamento e balanceamento",
      alinhamento_balanceamento_suspensao: "Alinhamento, balanceamento e suspensão",
      alinhamento_balanceamento_montagem: "Alinhamento, balanceamento e montagem",
      servicos: "Orçamento: serviços",
    },
    attendanceType =
      appointment.type === "revisao"
        ? "Revisão de 30 dias"
        : appointment.type === "retorno"
          ? "Retorno"
          : appointment.type === "garantia"
            ? "Garantia"
            : (appointment.appointmentServiceType
                ? serviceTypeLabels[appointment.appointmentServiceType]
                : "") ||
              "Atendimento comum",
    statusLabel =
      appointment.budget?.processStatus === "Finalizado"
        ? completedAttendanceLabel(appointment)
        : agendaStatusLabel(appointment),
    dateTime = (value?: string) =>
      value
        ? new Date(value).toLocaleString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })
        : "Não registrado";

  return (
    <div className="backdrop attendance-preview-backdrop" role="presentation">
      <section
        className="modal attendance-preview-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="attendance-preview-title"
      >
        <header className="attendance-preview-header">
          <span>
            <h2 id="attendance-preview-title">Resumo do atendimento</h2>
            <p>
              {appointment.client} · {appointment.vehicle || "Veículo não informado"}
              {appointment.plate ? ` · ${appointment.plate}` : ""}
            </p>
          </span>
          <button className="attendance-preview-close" onClick={close} aria-label="Fechar">
            ×
          </button>
        </header>
        <div className="attendance-preview-body">
          <div className="attendance-preview-badges">
            <b>{statusLabel}</b>
            <span>{attendanceType}</span>
            {appointment.workOrder && <span>OS {appointment.workOrder}</span>}
          </div>
          <details className="attendance-preview-panel" open>
            <summary>
              <span className="attendance-panel-title">Dados do cliente e do veículo</span>
            </summary>
            <div className="attendance-panel-content">
              <div className="attendance-preview-fields">
                <p><b>Cliente</b>{appointment.client || "Não informado"}</p>
                <p><b>WhatsApp / contato</b>{appointment.phone || "Não informado"}</p>
                <p><b>Veículo / modelo</b>{appointment.vehicle || "Não informado"}</p>
                <p><b>Placa</b>{appointment.plate || "Não informada"}</p>
                <p><b>Quilometragem</b>{appointment.km ? `${appointment.km} km` : "Não informada"}</p>
                {appointment.vehicleColor && <p><b>Cor do veículo</b>{appointment.vehicleColor}</p>}
              </div>
            </div>
          </details>
          <details className="attendance-preview-panel">
            <summary>
              <span className="attendance-panel-title">Agendamento</span><span className="attendance-panel-summary">{appointment.date ? appointment.date.split("-").reverse().join("/") : ""}{appointment.time ? ` · ${appointment.time}` : ""}</span>
            </summary>
            <div className="attendance-panel-content">
              <div className="attendance-preview-fields">
                <p><b>Data e horário</b>{fmt(appointment.date)}, às {appointment.time}</p>
                <p><b>Tipo de atendimento</b>{attendanceType}</p>
                <p><b>Agendado por</b>{appointment.scheduledBy || "Não informado"}</p>
                <p><b>Registro</b>{dateTime(appointment.createdAt)}</p>
              </div>
            </div>
          </details>
          <details className="attendance-preview-panel">
            <summary>
              <span className="attendance-panel-title">Avaliação</span><span className="attendance-panel-summary">{appointment.partsEvaluationSkipped ? "Não realizada" : evaluatedCount ? `${evaluatedCount} itens${attentionCount ? ` · ${attentionCount} com atenção` : ""}` : "Sem registro"}</span>
            </summary>
            <div className="attendance-panel-content">
              <div className="attendance-preview-fields">
                <p><b>Início</b>{appointment.startedAt || "Não iniciado"}</p>
                <p><b>Técnico</b>{appointment.tech || "Não informado"}</p>
                <p>
                  <b>Avaliação de peças</b>
                  {appointment.partsEvaluationSkipped
                    ? "Não realizada por opção do atendimento"
                    : evaluatedCount
                      ? `${evaluatedCount} itens avaliados${attentionCount ? ` · ${attentionCount} com atenção` : ""}`
                      : "Ainda sem itens registrados"}
                </p>
                <p><b>Registrada por</b>{appointment.evaluationRecordedBy || "Não informado"}</p>
                <p><b>Data do registro</b>{dateTime(appointment.evaluationRecordedAt)}</p>
              </div>
              <h4 className="attendance-panel-subtitle">Itens avaliados</h4>
              {!evaluationRows.length ? (
                <p className="attendance-preview-empty">Nenhum item de avaliação foi registrado.</p>
              ) : (
                <div className="attendance-evaluation-items">
                  {evaluationRows.map((item, index) => {
                    const label = item.state === "g"
                      ? "Bom estado"
                      : item.state === "y"
                        ? "Atenção"
                        : item.state === "r"
                          ? "Troca urgente"
                          : "Avaliado";
                    return (
                      <div className={`evaluation-result ${item.state}`} key={`${item.name}-${index}`}>
                        <span>
                          <b>{item.name}</b>
                          {item.note && <small>{item.note}</small>}
                        </span>
                        <strong>{label}</strong>
                        {item.quoted && <em>Incluído no orçamento</em>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </details>
          <details className="attendance-preview-panel">
            <summary>
              <span className="attendance-panel-title">Checklist de entrada</span><span className="attendance-panel-summary">{appointment.entryChecklist?.completedAt ? "Concluído" : appointment.entryChecklist?.skipped ? "Não feito" : "Pendente"}</span>
            </summary>
            <div className="attendance-panel-content">
              <p className="attendance-preview-empty">
                {appointment.entryChecklist?.completedAt
                  ? `Registrado em ${dateTime(appointment.entryChecklist.completedAt)}${appointment.entryChecklist.completedBy ? ` por ${appointment.entryChecklist.completedBy}` : ""}.`
                  : appointment.entryChecklist?.skipped
                    ? "Foi optado por não fazer o checklist na aprovação."
                    : "Ainda não registrado para este atendimento."}
              </p>
              <button className="entry-checklist-open" onClick={() => openEntryChecklist?.(appointment)}>
                {appointment.entryChecklist?.completedAt ? "Ver / editar checklist" : "Abrir checklist de entrada"}
              </button>
            </div>
          </details>
          <details className="attendance-preview-panel">
            <summary>
              <span className="attendance-panel-title">Orçamento e serviços</span><span className="attendance-panel-summary">{partRows.length || serviceRows.length ? brl(partsTotal + servicesTotal) : "Sem itens"}</span>
            </summary>
            <div className="attendance-panel-content">
              {!partRows.length && !serviceRows.length ? (
                <p className="attendance-preview-empty">Nenhum item de orçamento foi preenchido.</p>
              ) : (
                <div className="attendance-preview-items">
                  {partRows.map((part: any, index: number) => (
                    <div key={`part-${index}`}>
                      <span><b>{Number(part.qty ?? 1)}x</b> {part.item ?? part.name}</span>
                      <strong>{brl(Number(part.qty ?? 1) * saleOf(part, roundStep))}</strong>
                    </div>
                  ))}
                  {serviceRows.map((service: any, index: number) => (
                    <div key={`service-${index}`}>
                      <span><b>{service.quantity}x</b> {service.name}</span>
                      <strong>
                        {service.courtesy
                          ? "Cortesia"
                          : brl(service.quantity * service.value)}
                      </strong>
                    </div>
                  ))}
                </div>
              )}
              <div className="attendance-preview-meta">
                <span>
                  <b>Orçamento preenchido por</b>
                  {appointment.budgetEditedBy || "Não informado"}
                  {appointment.budgetEditedAt ? ` · ${dateTime(appointment.budgetEditedAt)}` : ""}
                </span>
                <span>
                  <b>Envio ao cliente</b>
                  {appointment.quoteSentAt
                    ? `${dateTime(appointment.quoteSentAt)}${appointment.quoteSentBy ? ` por ${appointment.quoteSentBy}` : ""}`
                    : "Ainda não registrado"}
                </span>
              </div>
            </div>
          </details>
          <details className="attendance-preview-panel">
            <summary>
              <span className="attendance-panel-title">Conferência</span><span className="attendance-panel-summary">{appointment.conference?.finalizedAt ? "Finalizada" : "Em aberto"}</span>
            </summary>
            <div className="attendance-panel-content">
              <div className="attendance-preview-fields">
                <p><b>Marcações registradas</b>{conferenceChecks}</p>
                <p><b>Situação</b>{appointment.conference?.finalizedAt ? "Finalizada" : "Em aberto"}</p>
                <p><b>Finalizada por</b>{appointment.conference?.finalizedBy || "Não informado"}</p>
                <p><b>Data</b>{dateTime(appointment.conference?.finalizedAt)}</p>
              </div>
            </div>
          </details>
          <details className="attendance-preview-panel">
            <summary>
              <span className="attendance-panel-title">Observações e registros</span>
            </summary>
            <div className="attendance-panel-content">
              <p className="attendance-preview-note">
                <b>Relato do cliente</b>
                {appointment.note?.trim() || "Não informado."}
              </p>
              <p className="attendance-preview-note attendance-preview-internal-note">
                <b>Observação interna da equipe</b>
                {appointment.internalNote?.trim() || "Nenhuma observação interna."}
              </p>
              {appointment.attendanceNote?.trim() && (
                <p className="attendance-preview-note attendance-preview-attendance-note">
                  <b>Anotação do atendimento — verificado e realizado</b>
                  {appointment.attendanceNote}
                </p>
              )}
              {budget?.patioNotes?.trim() && (
                <p className="attendance-preview-note"><b>Orientações para o pátio</b>{budget.patioNotes}</p>
              )}
              <div className="attendance-preview-fields">
                <p><b>Última edição</b>{appointment.lastEditedBy || "Não informado"}</p>
                <p><b>Data</b>{dateTime(appointment.lastEditedAt)}</p>
              </div>
            </div>
          </details>
        </div>
        <footer className="attendance-preview-footer">
          <span className="attendance-preview-footer-actions">
            <button className="entry-checklist-open" onClick={() => openEntryChecklist?.(appointment)}>
              {appointment.entryChecklist?.completedAt ? "Checklist de entrada" : "Abrir checklist de entrada"}
            </button>
            <button className="primary" onClick={close}>Fechar resumo</button>
          </span>
        </footer>
      </section>
      <style>{`
        .backdrop.attendance-preview-backdrop{z-index:1200;box-sizing:border-box;padding:clamp(8px,2vw,20px);display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr);place-items:center;overflow:hidden}
        .modal.attendance-preview-modal{display:flex;flex-direction:column;box-sizing:border-box;width:min(820px,100%);max-width:100%;min-width:0;min-height:0;max-height:100%;overflow:hidden;padding:0;border-radius:16px;background:var(--card,#fff);box-shadow:0 16px 60px #0004}
        .attendance-preview-modal *{box-sizing:border-box}
        .attendance-preview-modal :where(p,span,b,strong,em,small){min-width:0;overflow-wrap:anywhere}
        .attendance-preview-header{flex:none;display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:16px 20px;background:var(--card,#fff);border-bottom:1px solid var(--line,#dce2ea)}
        .attendance-preview-header>span{min-width:0}
        .attendance-preview-header h2{margin:0 0 4px;font-size:clamp(18px,3vw,23px);line-height:1.2}
        .attendance-preview-header p{margin:0;color:var(--muted,#5d6878);font-size:14px;line-height:1.35}
        .attendance-preview-modal .attendance-preview-close{flex:0 0 42px;min-width:42px;height:42px;padding:0;font-size:25px;line-height:1;color:var(--text,#111d2b);background:var(--card,#fff)}
        .attendance-preview-modal>.attendance-preview-body{display:block;flex:1 1 auto;min-height:0;min-width:0;width:100%;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;padding:12px 20px 16px}
        .attendance-preview-badges{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 12px}
        .attendance-preview-badges>*{max-width:100%;padding:6px 10px;border-radius:8px;background:#edf2f7;color:#334155;font-size:11px;line-height:1.3;text-transform:uppercase}
        .attendance-preview-badges b{background:#dff7e9;color:#08723c}
        .attendance-preview-panel{min-width:0;width:100%;margin:0 0 9px;border:1px solid var(--line,#dce2ea);border-radius:10px;background:var(--card,#fff);overflow:hidden}
        .attendance-preview-panel:last-child{margin-bottom:0}
        .attendance-preview-panel>summary{display:flex;align-items:center;gap:10px;min-height:48px;padding:12px 14px;cursor:pointer;list-style:none;background:#f3f6fa;color:#1b344d}
        .attendance-preview-panel>summary::-webkit-details-marker{display:none}
        .attendance-preview-panel>summary::after{content:"";flex:0 0 8px;width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg);margin-left:3px;margin-right:2px}
        .attendance-preview-panel[open]>summary{border-bottom:1px solid var(--line,#dce2ea);background:#e8eff7}
        .attendance-preview-panel[open]>summary::after{transform:rotate(225deg)}
        .attendance-preview-panel>summary:focus-visible{outline:2px solid #2563eb;outline-offset:-3px}
        .attendance-panel-title{flex:1 1 0;font-size:15px;font-weight:800;line-height:1.25}
        .attendance-panel-summary{flex:0 1 auto;max-width:48%;text-align:right;font-size:12px;font-weight:700;color:#465d73;line-height:1.25}
        .attendance-panel-content{min-width:0;padding:12px 14px}
        .attendance-preview-fields{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,160px),1fr));gap:8px;min-width:0}
        .attendance-preview-fields>p{display:block;min-width:0;margin:0;padding:9px 10px;border:1px solid var(--line,#dce2ea);border-radius:7px;font-size:14px;line-height:1.4;font-weight:600;overflow-wrap:anywhere}
        .attendance-preview-fields>p>b,.attendance-preview-meta b{display:block;margin-bottom:3px;color:var(--muted,#5d6878);font-size:11px;font-weight:700}
        .attendance-panel-subtitle{margin:13px 0 8px;font-size:14px}
        .attendance-preview-items{display:grid;gap:6px;min-width:0}
        .attendance-preview-items>div{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:start;gap:10px;min-width:0;padding:8px 10px;border-radius:7px;background:#f4f7fa;font-size:13px;line-height:1.4}
        .attendance-preview-items strong{text-align:right;max-width:100%;white-space:normal}
        .attendance-preview-meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,180px),1fr));gap:10px;min-width:0;margin-top:12px;padding-top:12px;border-top:1px solid var(--line,#dce2ea);font-size:13px;line-height:1.4}
        .attendance-preview-empty{margin:0 0 8px;color:var(--muted,#5d6878);font-size:13px}
        .attendance-evaluation-items{display:grid;gap:7px;min-width:0}
        .attendance-evaluation-items .evaluation-result{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,auto);align-items:start;gap:5px 10px;padding:9px 10px;border-left:4px solid #94a3b8;border-radius:7px;background:#f4f7fa;min-width:0;font-size:13px}
        .attendance-evaluation-items .evaluation-result.g{border-left-color:#16864b}
        .attendance-evaluation-items .evaluation-result.y{border-left-color:#d49a00;background:#fff9e8}
        .attendance-evaluation-items .evaluation-result.r{border-left-color:#d71920;background:#fff0f1}
        .attendance-evaluation-items .evaluation-result span{display:grid;gap:3px;min-width:0}
        .attendance-evaluation-items .evaluation-result small{color:#64748b;white-space:pre-wrap}
        .attendance-evaluation-items .evaluation-result strong{font-size:12px;text-align:right;white-space:normal}
        .attendance-evaluation-items .evaluation-result.g>strong{color:#08723c}
        .attendance-evaluation-items .evaluation-result.y>strong{color:#8a6200}
        .attendance-evaluation-items .evaluation-result.r>strong{color:#b3151d}
        .attendance-evaluation-items .evaluation-result em{grid-column:1/-1;justify-self:start;border-radius:6px;padding:3px 6px;background:#e8eef5;color:#334155;font-size:11px;font-style:normal;font-weight:700}
        .attendance-preview-note{display:block;margin:0 0 8px;padding:10px;border-radius:7px;background:#f4f7fa;white-space:pre-wrap;font-size:13px;line-height:1.45}
        .attendance-preview-note b{display:block;margin-bottom:4px}
        .attendance-preview-internal-note{background:#fff4cc!important;border-left:4px solid #d98b00;color:#5d3b00}
        .attendance-preview-attendance-note{background:#e8f7ee!important;border-left:4px solid #16864b;color:#123f27}
        .attendance-preview-modal .entry-checklist-open{max-width:100%;border:1px solid #7ca0c7;border-radius:8px;padding:9px 11px;background:#eef5fc;color:#173e68;font-size:13px;font-weight:800;cursor:pointer;white-space:normal;overflow-wrap:anywhere}
        .attendance-preview-modal .attendance-preview-footer{position:static;flex:none;display:flex;align-items:center;justify-content:flex-end;gap:8px;margin:0;padding:10px 20px;border-top:1px solid var(--line,#dce2ea);background:var(--card,#fff)}
        .attendance-preview-footer-actions{display:flex;align-items:stretch;justify-content:flex-end;gap:8px;flex-wrap:wrap;min-width:0;max-width:100%}
        .attendance-preview-footer button{min-width:0;max-width:100%;white-space:normal;overflow-wrap:anywhere}
        .dark .attendance-preview-panel>summary{background:#243345;color:#e5edf7}
        .dark .attendance-preview-panel[open]>summary{background:#34475d}
        .dark .attendance-panel-summary{color:#c0d2e4}
        .dark .attendance-preview-items>div,.dark .attendance-preview-note,.dark .attendance-preview-badges>span,.dark .attendance-evaluation-items .evaluation-result{background:#1c2938;color:#e5edf7}
        .dark .attendance-evaluation-items .evaluation-result small{color:#bdc9d8}
        .dark .attendance-evaluation-items .evaluation-result.g>strong{color:#86efac}
        .dark .attendance-evaluation-items .evaluation-result.y>strong{color:#fde68a}
        .dark .attendance-evaluation-items .evaluation-result.r>strong{color:#fca5a5}
        .dark .attendance-preview-internal-note{background:#493713!important;color:#ffe29a}
        .dark .attendance-preview-attendance-note{background:#173c29!important;color:#bcf6d5}
        @media(max-width:520px){
          .attendance-preview-header{padding:12px}
          .attendance-preview-modal>.attendance-preview-body{padding:10px}
          .attendance-preview-panel>summary{gap:8px;padding:10px}
          .attendance-panel-title{font-size:14px}
          .attendance-panel-summary{font-size:11px;max-width:43%}
          .attendance-panel-content{padding:9px}
          .attendance-preview-modal .attendance-preview-footer{padding:9px 10px}
          .attendance-preview-footer-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:100%}
          .attendance-preview-fields{grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr))}
        }
        @media(max-width:360px){
          .attendance-evaluation-items .evaluation-result{grid-template-columns:minmax(0,1fr)}
          .attendance-evaluation-items .evaluation-result strong{text-align:left}
        }
      `}</style>
    </div>
  );
}
function EvaluationStartModal({
  appointment,
  techs,
  currentUser,
  close,
  proceed,
}: any) {
  const now = new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    [form, setForm] = useState({
      evaluateParts: "",
      evaluator: appointment.tech || techs[0] || "",
      startedAt: appointment.startedAt || now,
      vehicle: appointment.vehicle || "",
      plate: appointment.plate || "",
      attendanceNote: appointment.attendanceNote || "",
    });
  return (
    <div className="backdrop">
      <form
        className="modal evaluation-start-modal"
        onSubmit={(event) => {
          event.preventDefault();
          proceed(form);
        }}
      >
        <div>
          <span>
            <h2>Iniciar atendimento</h2>
            <p>Confirme os dados e escolha se haverá avaliação de peças.</p>
          </span>
          <button type="button" onClick={close} aria-label="Fechar">
            ×
          </button>
        </div>
        <div className="evaluation-start-client">
          <b>{appointment.client}</b>
          <small>
            Agendado para {appointment.time} · Preenchendo agora: {currentUser}
          </small>
        </div>
        <section>
          <label className="wide">
            Qual atendimento será feito?
            <select
              required
              value={form.evaluateParts}
              onChange={(event) =>
                setForm({ ...form, evaluateParts: event.target.value })
              }
            >
              <option value="">Selecione uma opção</option>
              <option value="sim">Sim — abrir avaliação de peças</option>
              <option value="nao">
                Não — ir direto para orçamento de serviços
              </option>
              <option value="anotacao">
                Apenas anotação — finalizar sem avaliação ou orçamento
              </option>
            </select>
          </label>
          <label>
            {form.evaluateParts === "nao" || form.evaluateParts === "anotacao"
              ? "Responsável pelo atendimento"
              : "Quem está avaliando"}
            <select
              required
              value={form.evaluator}
              onChange={(event) =>
                setForm({ ...form, evaluator: event.target.value })
              }
            >
              <option value="">Selecione o avaliador</option>
              {techs.map((name: string) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label>
            Horário de início
            <input
              required
              type="time"
              value={form.startedAt}
              onChange={(event) =>
                setForm({ ...form, startedAt: event.target.value })
              }
            />
          </label>
          <label>
            Veículo
            <input
              required
              value={form.vehicle}
              placeholder="Informe o veículo"
              onChange={(event) =>
                setForm({ ...form, vehicle: event.target.value })
              }
            />
          </label>
          <label>
            Placa
            <input
              required
              value={form.plate}
              placeholder="Informe a placa"
              maxLength={8}
              onChange={(event) =>
                setForm({
                  ...form,
                  plate: event.target.value.toLocaleUpperCase("pt-BR"),
                })
              }
            />
          </label>
          {form.evaluateParts === "anotacao" && (
            <label className="wide">
              O que foi verificado e feito no atendimento?
              <textarea
                required
                value={form.attendanceNote}
                placeholder="Ex.: Verificado barulho na suspensão dianteira; reapertados os componentes e orientado o cliente."
                onChange={(event) =>
                  setForm({ ...form, attendanceNote: event.target.value })
                }
              />
            </label>
          )}
        </section>
        <p className="evaluation-start-help">
          {form.evaluateParts === "anotacao"
            ? "A anotação ficará salva no resumo do atendimento e o atendimento será finalizado, sem criar avaliação de peças ou orçamento."
            : form.evaluateParts === "nao"
            ? "A dispensa da avaliação ficará registrada e o orçamento abrirá diretamente na parte de serviços."
            : "O avaliador ficará registrado separadamente do usuário que está preenchendo o sistema."}
        </p>
        <footer>
          <button type="button" onClick={close}>
            Cancelar
          </button>
          <button type="submit" className="primary">
            {form.evaluateParts === "anotacao"
              ? "Salvar anotação e finalizar atendimento"
              : form.evaluateParts === "nao"
              ? "Confirmar e abrir orçamento →"
              : "Confirmar e abrir avaliação →"}
          </button>
        </footer>
      </form>
    </div>
  );
}

function Modal({ initial, currentUser, existingAppointments = [], close, save, remove }: any) {
  const schedulers = [
    ...new Set(["Anna", "Clissia", "Tiago", "Saulo", "Vitor", currentUser]),
  ].filter(Boolean);
  const [f, setF] = useState(
    initial ??
      ({
        id: Date.now(),
        date: iso(new Date()),
        time: "08:00",
        serviceTimeMode: "none",
        serviceTimeDuration: "",
        serviceTimeDate: "",
        absenceEndTime: "",
        client: "",
        phone: "",
        vehicle: "",
        vehicleBrand: "",
        vehicleColor: "",
        vehicleBody: "",
        plate: "",
        km: "",
        note: "",
        internalNote: "",
        type: "cliente",
        status: "agendado",
        confirmationReminderEnabled: true,
        leaveVehicle: false,
        tech: "",
        scheduledBy: currentUser,
        createdAt: new Date().toISOString(),
      } as Appt),
  );
  const [previousMaintenance, setPreviousMaintenance] = useState<PreviousMaintenance[]>(() =>
    normalizePreviousMaintenance(initial?.previousMaintenance));
  const updatePreviousMaintenance = (index: number, key: keyof PreviousMaintenance, value: string) =>
    setPreviousMaintenance(current => current.map((row, i) => i === index ? { ...row, [key]: value } : row));
  const [directApproval, setDirectApproval] = useState(false);
  const [directItems, setDirectItems] = useState<Partial<Record<DirectApprovalGroup, DirectApprovalItem>>>({});
  const directGroups = directApprovalGroups(f.appointmentServiceType);
  const canApproveDirectly = f.type === "cliente" && directGroups.length > 0 &&
    !initial?.budget && (!initial || initial.status === "agendado");
  const directBudget = canApproveDirectly && directApproval ? directApprovalBudget(directGroups, directItems) : null;
  const directTotal = directBudget ? directBudget.selectedServices.reduce((sum, index) =>
    sum + directBudget.serviceQty[index] * (directBudget.servicePrices?.[index] ?? 0), 0) : 0;
  const changeDirectItem = (group: DirectApprovalGroup, index: number) => {
    setDirectItems(current => {
      if (!Number.isInteger(index) || index < 0) {
        const next = { ...current }; delete next[group]; return next;
      }
      return { ...current, [group]: {
        index, qty: String(DIRECT_APPROVAL_GROUPS[group].qty), price: String(SERVICES[index]?.[1] ?? 0),
      }};
    });
  };
  const [reviewSearch, setReviewSearch] = useState("");
  const reviewMatches = (existingAppointments as Appt[])
    .filter((appointment) => appointment.type !== "bloqueio")
    .filter((appointment) => f.type !== "retorno" || appointment.status === "servico")
    .filter((appointment) => {
      const query = normalizeSearch(reviewSearch);
      if (query.length < 2) return false;
      return [
        appointment.client,
        appointment.phone,
        appointment.vehicle,
        appointment.plate,
      ].some((value) => normalizeSearch(String(value || "")).includes(query));
    })
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`))
    .slice(0, 6);
  const returnServiceSummary = (appointment: Appt) => {
    const services = [
      ...(appointment.budget?.selectedServices ?? []).map((index: number) => SERVICES[index]?.[0] || ""),
      ...(appointment.budget?.manualServices ?? []).map((service: any) => String(service?.name || "")),
      ...(appointment.budget?.parts ?? []).map((part: any) => String(part?.item || "")),
    ].filter(Boolean);
    return services.length ? services.slice(0, 3).join(" · ") + (services.length > 3 ? "…" : "") : "Serviço executado — itens não detalhados";
  };
  return (
    <div className="backdrop">
      <form
        className="modal appointment-modal"
        onSubmit={(e) => {
          e.preventDefault();
          if (
            f.type === "bloqueio" &&
            (!f.absenceEndTime || f.absenceEndTime <= f.time)
          ) {
            alert("Informe um horário final posterior ao início da ausência.");
            return;
          }
          const savedForm = { ...f, previousMaintenance: normalizePreviousMaintenance(previousMaintenance) };
          if (canApproveDirectly && directApproval) {
            if (!directBudget) {
              alert("Selecione os serviços previstos e informe quantidade e valor de cada item.");
              return;
            }
            const now = new Date().toISOString();
            save({
              ...savedForm,
              status: "servico",
              approvedFromSchedule: true,
              partsEvaluationSkipped: true,
              serviceScheduled: true,
              serviceScheduledFor: f.date,
              serviceScheduledTime: f.time,
              appointmentServiceType: appointmentTypeFromBudget(directBudget),
              budget: directBudget,
              budgetEditedBy: currentUser,
              budgetEditedAt: now,
            } as Appt);
            return;
          }
          save(savedForm);
        }}
      >
        <style>{`
          .appointment-modal{display:flex;flex-direction:column;width:min(1120px,calc(100vw - 40px))!important;max-width:1120px!important;max-height:calc(100vh - 30px)!important;overflow:hidden!important}
          .appointment-modal>div:first-of-type{flex:0 0 auto}
          .appointment-modal>section{display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:11px 12px!important;min-height:0;overflow-y:auto;padding-right:5px}
          .appointment-modal>section>label{min-width:0;margin:0!important}
          .appointment-modal>section>label.wide{grid-column:span 2}
          .appointment-modal input,.appointment-modal select{min-width:0}
          .appointment-modal textarea{min-height:82px;resize:vertical}
          .appointment-customer-note-field{grid-column:1/span 2!important}
          .appointment-internal-note-field{grid-column:3/span 2!important}
          .appointment-modal .appointment-progress-toggle,.appointment-modal .appointment-leave-vehicle-toggle{grid-column:1/-1!important}
          .appointment-leave-vehicle-toggle{display:flex!important;align-items:flex-start!important;gap:10px!important;padding:10px!important;border:1px solid #bfd7ea!important;border-radius:9px!important;background:#f4faff!important}
          .appointment-leave-vehicle-toggle input{width:auto!important;margin-top:3px!important}.appointment-leave-vehicle-toggle span{display:grid!important;gap:3px!important}.appointment-leave-vehicle-toggle small{color:#52677d!important;font-size:11px!important}
          .appointment-modal>.toggle{flex:0 0 auto;margin:10px 0 0!important}
          .appointment-modal>footer{position:sticky;bottom:0;z-index:3;flex:0 0 auto;margin-top:8px;padding-top:10px;background:var(--card,#fff);box-shadow:0 -8px 16px rgba(255,255,255,.88)}
          .appointment-internal-note-field{padding:10px;border:1px solid #efd58b;border-radius:9px;background:#fffaf0}
          .direct-approval-box{grid-column:1/-1;display:grid;gap:10px;padding:13px;border:1px solid #a9d9b5;border-radius:9px;background:#f2faf4;color:#1d4730}
          .direct-approval-toggle{display:flex!important;gap:10px;align-items:flex-start;margin:0!important}.direct-approval-toggle input{width:auto!important;flex:0 0 auto;margin-top:3px!important}.direct-approval-toggle span{display:grid;gap:3px}.direct-approval-toggle small{font-size:12px;font-weight:400}
          .direct-approval-items{display:grid;gap:7px}
          .direct-approval-item{display:grid;grid-template-columns:minmax(180px,1fr) 90px 125px 115px;gap:10px;align-items:end;padding:9px;border:1px solid #c4ddc9;border-radius:7px;background:#fff}
          .direct-approval-item label{min-width:0;margin:0!important}.direct-approval-item input,.direct-approval-item select{width:100%;box-sizing:border-box}.direct-approval-item>b{min-height:38px;display:flex;align-items:center;justify-content:flex-end;white-space:nowrap}
          .direct-approval-total{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}.direct-approval-total strong{font-size:19px}
          .app.dark .direct-approval-box{background:#182c25;color:#cbe9d1;border-color:#3c7351}.app.dark .direct-approval-item{background:#17202c;border-color:#3c7351}
          @media(max-width:580px){.direct-approval-item{grid-template-columns:1fr 1fr}.direct-approval-item>label:first-child{grid-column:1/-1}.direct-approval-item>b{grid-column:1/-1;min-height:0}.direct-approval-box{padding:9px}}
          .appointment-maintenance{grid-column:1/-1!important;border:1px solid #c7d4e0;border-radius:9px;padding:11px;display:grid;gap:8px;background:#f7fafc}
          .appointment-maintenance-top{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}.appointment-maintenance-top span{display:grid;gap:3px}.appointment-maintenance-top small{font-size:11px;font-weight:400;color:#52677d}
          .appointment-maintenance-row{display:grid;grid-template-columns:150px 125px minmax(150px,1fr) auto;align-items:end;gap:8px;padding:8px;border:1px solid #d6e0ea;border-radius:7px;background:#fff}
          .appointment-maintenance-row label{min-width:0;margin:0!important}.appointment-maintenance-row input,.appointment-maintenance-row textarea{width:100%;box-sizing:border-box}.appointment-maintenance-row textarea{min-height:42px!important;resize:vertical}.appointment-maintenance-row button{white-space:nowrap}
          .app.dark .appointment-maintenance{background:#192735;border-color:#3e5164}.app.dark .appointment-maintenance-row{background:#16202c;border-color:#3e5164}.app.dark .appointment-maintenance-top small{color:#a7b9c9}
          @media(max-width:650px){.appointment-maintenance-row{grid-template-columns:1fr 1fr}.appointment-maintenance-row label:nth-child(3){grid-column:1/-1}.appointment-maintenance-row button{grid-column:1/-1;justify-self:end}}
          .appointment-review-search{grid-column:1/-1!important;padding:10px;border:1px solid #bad0e6;border-radius:9px;background:#f5faff}
          .appointment-review-search>b{display:block;margin-bottom:5px;font-size:13px}
          .appointment-review-search>small{display:block;margin:5px 0 8px;color:#52677d;font-size:11px}
          .appointment-review-search input{width:100%;box-sizing:border-box}
          .appointment-review-results{display:grid;gap:5px;margin-top:8px}
          .appointment-review-results button{text-align:left;border:1px solid #b8cae0;border-radius:7px;padding:7px 9px;background:#fff;color:#10233a;font-weight:700;cursor:pointer}
          .appointment-review-results button small{display:block;margin-top:2px;color:#586b7d;font-weight:500}
          .appointment-review-results button:hover{border-color:#1676c0;background:#eef7ff}
          .appointment-internal-note-field textarea{background:#fffef9}
          .appointment-internal-note-field>small{display:block;margin-top:5px;color:#7a5a13;font-size:11px}
          .app.dark .appointment-internal-note-field{border-color:#735c25;background:#302816}
          .app.dark .appointment-internal-note-field textarea{background:#17202c}
          .app.dark .appointment-internal-note-field>small{color:#ffe29a}
          .app.dark .appointment-modal>footer{background:#111c29;box-shadow:0 -8px 16px rgba(17,28,41,.9)}
          @media(max-width:900px){
            .appointment-modal{width:min(650px,calc(100vw - 24px))!important;max-height:calc(100vh - 20px)!important}
            .appointment-modal>section{grid-template-columns:repeat(2,minmax(0,1fr))!important}
            .appointment-customer-note-field,.appointment-internal-note-field{grid-column:1/-1!important}
          }
          @media(max-width:580px){
            .appointment-modal{width:calc(100vw - 12px)!important}
            .appointment-modal>section{grid-template-columns:1fr!important}
            .appointment-modal>section>label.wide,.appointment-customer-note-field,.appointment-internal-note-field,.appointment-modal .appointment-progress-toggle,.appointment-modal .appointment-leave-vehicle-toggle{grid-column:1!important}
            .appointment-modal>footer{display:grid!important;grid-template-columns:1fr 1fr}
            .appointment-modal>footer .danger{grid-column:1/-1}
          }
        `}</style>
        <div>
          <span>
            <h2>{initial ? "Editar agendamento" : "Novo agendamento"}</h2>
            <p>Cliente, retorno, garantia, revisão ou ausência.</p>
          </span>
          <button type="button" onClick={close}>
            ×
          </button>
        </div>
        <section>
          <label>
            Tipo
            <select
              value={f.type}
              disabled={!!initial?.approvedFromSchedule && initial.status === "servico"}
              onChange={(e) => {
                setDirectApproval(false); setDirectItems({});
                setF({
                  ...f,
                  type: e.target.value as any,
                  appointmentServiceType:
                    e.target.value === "cliente"
                      ? f.appointmentServiceType
                      : undefined,
                  reviewWithService:
                    e.target.value === "revisao" ? f.reviewWithService : false,
                });
              }}
            >
              <option value="cliente">Atendimento comum</option>
              <option value="retorno">Retorno após serviço</option>
              <option value="garantia">Garantia</option>
              <option value="revisao">Revisão de 30 dias — cortesia</option>
              <option value="bloqueio">Ausência de funcionário</option>
            </select>
          </label>
          {f.type === "cliente" && (
            <label className="wide">
              Tipo do serviço previsto
              <select
                required
                value={f.appointmentServiceType || ""}
                disabled={!!initial?.approvedFromSchedule && initial.status === "servico"}
                onChange={(e) => {
                  setDirectApproval(false); setDirectItems({});
                  setF({
                    ...f,
                    appointmentServiceType: e.target.value as
                      | "gabaritagem"
                      | "pecas"
                      | "alinhamento_3d"
                      | "alinhamento_3d_gabaritagem"
                      | "alinhamento_balanceamento"
                      | "alinhamento_balanceamento_suspensao"
                      | "alinhamento_balanceamento_montagem"
                      | "servicos",
                  });
                }}
              >
                <option value="">Selecione o motivo do agendamento</option>
                <option value="gabaritagem">Avaliação gabaritagem</option>
                <option value="pecas">Avaliação Peças Suspensão</option>
                <option value="alinhamento_3d">Alinhamento 3D</option>
                <option value="alinhamento_3d_gabaritagem">
                  Alinhamento 3D e avaliação gabaritagem
                </option>
                <option value="alinhamento_balanceamento">
                  Alinhamento e balanceamento
                </option>
                <option value="alinhamento_balanceamento_suspensao">
                  Alinhamento, balanceamento e suspensão
                </option>
                <option value="alinhamento_balanceamento_montagem">
                  Alinhamento, balanceamento e montagem
                </option>
                <option value="servicos">
                  Orçamento: serviços — outro tipo
                </option>
              </select>
              <small>
                Esta informação aparecerá imediatamente na agenda dos
                técnicos.
              </small>
            </label>
          )}
          {canApproveDirectly && (
            <div className="direct-approval-box">
              <label className="direct-approval-toggle">
                <input type="checkbox" checked={directApproval} onChange={event => setDirectApproval(event.target.checked)} />
                <span><b>Orçamento já aprovado pelo cliente</b><small>Escolha os itens e salve diretamente como serviço aprovado, sem abrir a avaliação.</small></span>
              </label>
              {directApproval && <>
                <div className="direct-approval-items">
                  {directGroups.map(group => {
                    const config = DIRECT_APPROVAL_GROUPS[group], item = directItems[group];
                    return <div className="direct-approval-item" key={group}>
                      <label>{config.label}<select required value={item?.index ?? ""} onChange={event => changeDirectItem(group, event.target.value === "" ? -1 : Number(event.target.value))}>
                        <option value="">Selecione o item</option>
                        {config.indexes.map(index => <option key={index} value={index}>{SERVICES[index][0]}</option>)}
                      </select></label>
                      <label>Qtd.<input aria-label={`Quantidade de ${config.label}`} type="number" min="1" step="1" required disabled={!item} value={item?.qty ?? ""} onChange={event => item && setDirectItems(current => ({ ...current, [group]: { ...item, qty: event.target.value } }))}/></label>
                      <label>Valor unitário R$<input aria-label={`Valor unitário de ${config.label}`} type="number" min="0" step="0.01" inputMode="decimal" required disabled={!item} value={item?.price ?? ""} onChange={event => item && setDirectItems(current => ({ ...current, [group]: { ...item, price: event.target.value } }))}/></label>
                      <b>{item && item.qty && item.price ? brl(Number(item.qty) * Number(item.price)) : "—"}</b>
                    </div>;
                  })}
                </div>
                <div className="direct-approval-total"><small>{directBudget ? "Total dos serviços, antes das condições de pagamento." : "Selecione todos os itens previstos para aprovar."}</small><strong>{directBudget ? brl(directTotal) : "—"}</strong></div>
              </>}
            </div>
          )}
          {initial?.approvedFromSchedule && initial.status === "servico" && initial.budget && (
            <div className="direct-approval-box"><b>✓ Serviço aprovado</b><small>Os itens e valores estão salvos na proposta. Para alterá-los, use Abrir proposta.</small></div>
          )}
          {(f.type === "revisao" || f.type === "retorno") && (
            <div className="appointment-review-search">
              <b>{f.type === "retorno" ? "Buscar veículo com atendimento anterior" : "Buscar cliente já cadastrado"}</b>
              <small>{f.type === "retorno" ? "Digite o nome, WhatsApp, veículo ou placa. Ao escolher, os dados são preenchidos e o retorno ficará relacionado ao último atendimento desse veículo." : "Digite o nome, WhatsApp, veículo ou placa. Ao escolher, os dados do cliente serão preenchidos para esta revisão."}</small>
              <input
                value={reviewSearch}
                onChange={(event) => setReviewSearch(event.target.value)}
                placeholder="Ex.: João, Gol ou ABC1D23"
              />
              {reviewSearch.trim().length >= 2 && (
                <div className="appointment-review-results">
                  {reviewMatches.length ? reviewMatches.map((appointment) => (
                    <button
                      key={appointment.id}
                      type="button"
                      onClick={() => {
                        setF({
                          ...f,
                          client: appointment.client || f.client,
                          phone: appointment.phone || "",
                          vehicle: appointment.vehicle || "",
                          vehicleBrand: appointment.vehicleBrand || "",
                          vehicleColor: appointment.vehicleColor || "",
                          vehicleBody: appointment.vehicleBody || "",
                          plate: appointment.plate || "",
                          km: appointment.km || "",
                        });
                        setReviewSearch("");
                      }}
                    >
                      {appointment.client || "Cliente sem nome"}
                      <small>{[appointment.vehicle, appointment.plate, appointment.phone].filter(Boolean).join(" · ") || "Dados do veículo não informados"}{f.type === "retorno" ? ` · Último serviço: ${returnServiceSummary(appointment)}` : ""}</small>
                    </button>
                  )) : <small>Nenhum cliente encontrado.</small>}
                </div>
              )}
            </div>
          )}
          {f.type === "revisao" && (
            <label className="wide appointment-progress-toggle">
              <input
                type="checkbox"
                checked={!!f.reviewWithService}
                onChange={(e) =>
                  setF({ ...f, reviewWithService: e.target.checked })
                }
              />
              <span>
                <b>Incluir peças ou serviços neste atendimento</b>
                <small>
                  Após salvar a revisão, o atendimento continuará para a
                  avaliação e o orçamento de peças e mão de obra.
                </small>
              </span>
            </label>
          )}
          <label>
            Agendado por
            <select
              value={f.scheduledBy || currentUser}
              onChange={(e) => setF({ ...f, scheduledBy: e.target.value })}
            >
              {schedulers.map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          </label>
          <label>
            Data
            <input
              required
              type="date"
              value={f.date}
              onChange={(e) => setF({ ...f, date: e.target.value })}
            />
          </label>
          <label>
            {f.type === "bloqueio" ? "Início da ausência" : "Horário"}
            <input
              required
              type="time"
              value={f.time}
              onChange={(e) => setF({ ...f, time: e.target.value })}
            />
          </label>
          {f.type !== "bloqueio" && (
            <>
              <label>
                Previsão do serviço na mensagem
                <select
                  value={f.serviceTimeMode || "none"}
                  onChange={(e) =>
                    setF({
                      ...f,
                      serviceTimeMode: e.target.value as
                        | "none"
                        | "duration"
                        | "date",
                    })
                  }
                >
                  <option value="none">Não informar</option>
                  <option value="duration">Informar tempo do serviço</option>
                  <option value="date">Informar data de conclusão</option>
                </select>
              </label>
              {f.serviceTimeMode === "duration" && (
                <label className="wide">
                  Tempo previsto do serviço
                  <input
                    value={f.serviceTimeDuration || ""}
                    onChange={(e) =>
                      setF({ ...f, serviceTimeDuration: e.target.value })
                    }
                    placeholder="Ex.: 1 dia e meio"
                  />
                  <small>Este texto será incluído na mensagem do cliente.</small>
                </label>
              )}
              {f.serviceTimeMode === "date" && (
                <label>
                  Data prevista de conclusão
                  <input
                    type="date"
                    value={f.serviceTimeDate || ""}
                    onChange={(e) =>
                      setF({ ...f, serviceTimeDate: e.target.value })
                    }
                  />
                </label>
              )}
            </>
          )}
          {f.type === "bloqueio" && (
            <label>
              Final da ausência
              <input
                required
                type="time"
                value={f.absenceEndTime || ""}
                onChange={(e) =>
                  setF({ ...f, absenceEndTime: e.target.value })
                }
              />
            </label>
          )}
          <label>
            {f.type === "bloqueio"
              ? "Nome do funcionário ausente"
              : "Nome do cliente / funcionário"}
            <input
              required
              value={f.client}
              onChange={(e) => setF({ ...f, client: e.target.value })}
            />
          </label>
          {f.type !== "bloqueio" && (
            <>
          <label>
            WhatsApp
            <input
              value={f.phone}
              onChange={(e) => setF({ ...f, phone: e.target.value })}
            />
          </label>
          <label>
            Modelo do veículo
            <input
              list="vehicle-model-list"
              value={f.vehicle}
              onChange={(e) => {
                const vehicle = e.target.value;
                const found = findVehicle(vehicle);
                setF({
                  ...f,
                  vehicle,
                  vehicleBrand: found?.[1] ?? f.vehicleBrand,
                  vehicleBody: found?.[2] ?? f.vehicleBody,
                });
              }}
              placeholder="Digite, por exemplo: Gol"
            />
            <datalist id="vehicle-model-list">
              {VEHICLE_CATALOG.map(([model, brand]) => (
                <option key={`${brand}-${model}`} value={model}>
                  {brand}
                </option>
              ))}
            </datalist>
            <small>Ao reconhecer o modelo, o sistema preenche a marca.</small>
          </label>
          <label>
            Marca
            <input
              value={f.vehicleBrand || ""}
              onChange={(e) => setF({ ...f, vehicleBrand: e.target.value })}
              placeholder="Ex.: Volkswagen"
            />
          </label>
          <label>
            Cor do veículo
            <input
              list="vehicle-color-list"
              value={f.vehicleColor || ""}
              onChange={(e) => setF({ ...f, vehicleColor: e.target.value })}
              placeholder="Ex.: Branco"
            />
            <datalist id="vehicle-color-list">
              {["Branco", "Preto", "Prata", "Cinza", "Vermelho", "Azul", "Verde", "Bege", "Marrom"].map((color) => (
                <option key={color} value={color} />
              ))}
            </datalist>
          </label>
          <label>
            Tipo do veículo
            <select
              value={f.vehicleBody || ""}
              onChange={(e) => setF({ ...f, vehicleBody: e.target.value })}
            >
              <option value="">Automóvel</option>
              <option>Hatch</option>
              <option>Sedã</option>
              <option>SUV</option>
              <option>Picape</option>
              <option>Van</option>
            </select>
          </label>
          <label>
            Placa (opcional)
            <input
              value={f.plate}
              onChange={(e) =>
                setF({ ...f, plate: e.target.value.toUpperCase() })
              }
            />
            <small>
              Ao conectar uma base veicular, modelo e ano poderão ser
              consultados.
            </small>
          </label>
          <label>
            Quilometragem (opcional)
            <input
              value={f.km}
              onChange={(e) => setF({ ...f, km: e.target.value })}
            />
          </label>
            </>
          )}
          <label className="wide appointment-customer-note-field">
            {f.type === "bloqueio"
              ? "Motivo da ausência (opcional)"
              : "Relato do cliente (opcional)"}
            <textarea
              value={f.note}
              onChange={(e) => setF({ ...f, note: e.target.value })}
              placeholder={
                f.type === "bloqueio"
                  ? "Ex.: consulta médica, compromisso particular ou outro motivo."
                  : f.type === "revisao"
                  ? "Informe o serviço que será revisado."
                  : f.type === "garantia"
                    ? "Descreva o item ou serviço coberto pela garantia."
                    : f.type === "retorno"
                      ? "Descreva o barulho ou problema relatado no retorno."
                      : "Descreva o relato ou motivo do agendamento."
              }
            />
          </label>
          {f.type !== "bloqueio" && (
            <label className="wide appointment-internal-note-field">
              Observação interna da equipe (opcional)
              <textarea
                value={f.internalNote || ""}
                onChange={(e) => setF({ ...f, internalNote: e.target.value })}
                placeholder="Anote aqui orientações importantes para a equipe antes de abrir o atendimento."
              />
              <small>
                Visível apenas para a equipe. Não será enviada nas mensagens ao cliente.
              </small>
            </label>
          )}
          {f.type !== "bloqueio" && (
            <div className="appointment-maintenance">
              <div className="appointment-maintenance-top">
                <span><b>Manutenções anteriores (opcional)</b><small>Preencha os dados conhecidos para imprimir na ficha de pré-atendimento.</small></span>
                <button type="button" onClick={() => setPreviousMaintenance(current => [...current, { date: "", km: "", services: "" }])}>+ Adicionar manutenção</button>
              </div>
              {previousMaintenance.map((row, index) => (
                <div className="appointment-maintenance-row" key={index}>
                  <label>Data<input type="date" value={row.date} onChange={event => updatePreviousMaintenance(index, "date", event.target.value)}/></label>
                  <label>KM<input inputMode="numeric" value={row.km} onChange={event => updatePreviousMaintenance(index, "km", event.target.value)} placeholder="Ex.: 80.000"/></label>
                  <label>Peças / serviços trocados<textarea rows={2} value={row.services} onChange={event => updatePreviousMaintenance(index, "services", event.target.value)} placeholder="Ex.: amortecedores dianteiros"/></label>
                  <button type="button" className="danger" onClick={() => setPreviousMaintenance(current => current.filter((_, i) => i !== index))}>Remover</button>
                </div>
              ))}
            </div>
          )}
          {f.type !== "bloqueio" && (
            <label className="wide appointment-leave-vehicle-toggle">
              <input
                type="checkbox"
                checked={!!f.leaveVehicle}
                onChange={(e) =>
                  setF({ ...f, leaveVehicle: e.target.checked })
                }
              />
              <span>
                <b>Cliente deixará o veículo na oficina</b>
                <small>
                  Marque quando ele vier somente para deixar o veículo. A observação aparecerá na ficha de pré-atendimento.
                </small>
              </span>
            </label>
          )}
          {f.type !== "bloqueio" && (
            <label className="wide appointment-progress-toggle">
              <input
                type="checkbox"
                checked={!!f.inProgress}
                onChange={(e) => setF({ ...f, inProgress: e.target.checked })}
              />
              <span>
                <b>Veículo está na oficina — atendimento em andamento</b>
                <small>
                  Marque para exibir este veículo no acompanhamento, mesmo que a
                  avaliação ou o orçamento ainda não tenham sido concluídos.
                </small>
              </span>
            </label>
          )}
        </section>
        {f.type !== "bloqueio" && (
          <label className="toggle">
            <input
              type="checkbox"
              checked={f.confirmationReminderEnabled !== false}
              onChange={(event) =>
                setF({ ...f, confirmationReminderEnabled: event.target.checked })
              }
            />{" "}
            Preparar confirmação de horário um dia antes
          </label>
        )}
        <footer>
          {initial && (
            <button
              type="button"
              className="danger"
              onClick={() => {
                if (
                  confirm(
                    `ATENÇÃO: deseja realmente excluir o agendamento de ${f.client}? Esta ação não poderá ser desfeita.`,
                  )
                )
                  remove(f);
              }}
            >
              Excluir agendamento
            </button>
          )}
          <button type="button" onClick={close}>
            Cancelar
          </button>
          <button className="primary" disabled={canApproveDirectly && directApproval && !directBudget}>{canApproveDirectly && directApproval ? "Aprovar e salvar agendamento" : "Salvar agendamento"}</button>
        </footer>
      </form>
    </div>
  );
}
const ENTRY_PHOTOS: Array<[string, string]> = [
  ["front", "Frente do veículo"], ["rear", "Traseira do veículo"],
  ["leftSide", "Lateral esquerda"], ["rightSide", "Lateral direita"],
  ["wheelFL", "Roda dianteira esquerda"], ["wheelFR", "Roda dianteira direita"],
  ["wheelRL", "Roda traseira esquerda"], ["wheelRR", "Roda traseira direita"],
  ["panel", "Painel interno ligado"], ["trunk", "Porta-malas e estepe"],
  ["frontLights", "Luzes dianteiras"], ["rearLights", "Luzes traseiras"], ["turnSignal", "Seta funcionando"],
];
const emptyEntryChecklist = (): VehicleEntryChecklist => ({
  startedAt: new Date().toISOString(), photos: {},
  photoChecks: Object.fromEntries(ENTRY_PHOTOS.map(([key]) => [key, false])),
  protections: { steering: false, seat: false, gear: false },
  lights: { front: false, rear: false, turnSignal: false },
  wipers: "", notes: "",
});
function VehicleEntryChecklistModal({ appointment, currentUser, close, save }: any) {
  const existing = appointment.entryChecklist as VehicleEntryChecklist | undefined,
    [started, setStarted] = useState(!!existing?.startedAt && !existing.skipped),
    [draft, setDraft] = useState<VehicleEntryChecklist>(() => ({ ...emptyEntryChecklist(), ...(existing ?? {}), photoChecks: { ...Object.fromEntries(ENTRY_PHOTOS.map(([key]) => [key, false])), ...(existing?.photoChecks ?? {}) } })),
    [copied, setCopied] = useState(false),
    formatTime = (value?: string) => value ? new Date(value).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" }) : "Não registrada",
    saveChecklist = () => save({ ...draft, skipped: false, completedAt: new Date().toISOString(), completedBy: currentUser }),
    skipChecklist = () => save({ ...draft, skipped: true, skippedAt: new Date().toISOString(), skippedBy: currentUser }),
    reportStatus = draft.notes.trim() ? "Com observação" : "Sem observações registradas",
    whatsapp = String(appointment.phone || "").replace(/\D/g, ""),
    whatsappNumber = whatsapp.length >= 10 && whatsapp.length <= 11 ? `55${whatsapp}` : whatsapp;
  return (
    <div className="backdrop entry-checklist-backdrop">
      <div className="modal entry-checklist-modal">
        <style>{`
          .entry-checklist-modal{width:min(1120px,calc(100vw - 34px));max-width:1120px;max-height:calc(100vh - 30px);overflow:auto;padding:0}.entry-checklist-modal>.entry-checklist-form{display:block!important;padding:18px 20px 110px!important}.entry-checklist-modal>header{position:sticky;z-index:3;top:0;display:flex;justify-content:space-between;gap:16px;padding:17px 20px;border-bottom:4px solid #df1823;background:#111d2b;color:#fff}.entry-checklist-modal h2{margin:0;font-size:21px}.entry-checklist-modal header p{margin:4px 0 0;color:#d9e3ed;font-size:12px}.entry-checklist-modal header button{border:0;background:transparent;color:#fff;font-size:28px;cursor:pointer}.entry-checklist-intro{padding:24px}.entry-checklist-intro p{line-height:1.55;color:#4a5b6e}.entry-checklist-intro aside{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin:18px 0;padding:14px;border-radius:11px;background:#f4f7fa}.entry-checklist-intro aside span{display:grid;gap:3px;font-size:12px}.entry-checklist-intro aside b{font-size:13px}.entry-checklist-intro footer,.entry-checklist-footer{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:10px;margin-top:20px}.entry-checklist-intro button,.entry-checklist-footer button{border:1px solid #bac6d4;border-radius:8px;padding:10px 13px;background:#fff;font-weight:900;cursor:pointer}.entry-checklist-intro .primary,.entry-checklist-footer .primary{border-color:#16864b;background:#16864b;color:#fff}.entry-checklist-intro .skip{color:#8b2730}.entry-checklist-summary{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:16px}.entry-checklist-summary span{display:grid;gap:3px;padding:9px 10px;border:1px solid #d8e0e8;border-radius:8px;background:#f8fafc;font-size:12px}.entry-checklist-summary small{color:#64748b;font-size:9px;font-weight:900}.entry-checklist-summary b{overflow-wrap:anywhere}.entry-checklist-section{display:block!important;margin-top:14px;border:1px solid #d8e0e8;border-radius:11px;overflow:hidden}.entry-checklist-section>h3{margin:0;padding:10px 12px;background:#eef3f8;color:#172b44;font-size:14px}.entry-checklist-section>p{margin:0;padding:8px 12px;color:#64748b;font-size:11px}.entry-photo-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;padding:14px}.entry-photo{display:grid;gap:7px;min-width:0;padding:10px;border:1px solid #d4dde7;border-radius:9px;background:#fff}.entry-photo b{font-size:12px;line-height:1.2}.entry-photo figure{display:grid;place-items:center;min-height:158px;margin:0;border:1px dashed #aebccb;border-radius:6px;background:#f7f9fb;overflow:hidden}.entry-photo figure img{display:block;width:100%;height:158px;object-fit:cover}.entry-photo small{color:#617084;font-size:10px;line-height:1.2}.entry-photo input{width:100%;font-size:10px}.entry-checks{display:grid;grid-template-columns:1.2fr 1fr;gap:14px;padding:12px}.entry-protections,.entry-lights,.entry-wipers{display:grid;gap:8px}.entry-protections label,.entry-lights label{display:flex;align-items:center;gap:8px;padding:8px;border:1px solid #d8e0e8;border-radius:7px;font-size:12px;font-weight:800}.entry-protections input,.entry-lights input{width:17px;height:17px}.entry-wipers>span{font-size:12px;font-weight:900}.entry-wiper-options{display:flex;flex-wrap:wrap;gap:8px}.entry-wiper-options label{display:flex;align-items:center;gap:5px;padding:7px 9px;border:1px solid #d8e0e8;border-radius:7px;font-size:11px;font-weight:900}.entry-wiper-options .ok{background:#e8f7ed;color:#08783b}.entry-wiper-options .attention{background:#fff7d7;color:#8a6200}.entry-wiper-options .replace{background:#ffe8ea;color:#b3131b}.entry-notes{display:grid;gap:7px;padding:12px}.entry-notes textarea{min-height:78px;padding:9px;border:1px solid #b8c5d3;border-radius:8px;font:inherit;resize:vertical}.entry-checklist-status{padding:8px 10px;border-radius:7px;font-size:12px;font-weight:900}.entry-checklist-status.ok{background:#e8f7ed;color:#08783b}.entry-checklist-status.attention{background:#fff7d7;color:#8a6200}.entry-checklist-print-sheet{display:none}@media(max-width:1200px){.entry-photo-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.entry-photo figure,.entry-photo figure img{height:210px}.entry-checklist-summary{grid-template-columns:repeat(2,1fr)}}@media(max-width:800px){.entry-checklist-modal{width:calc(100vw - 12px)}.entry-checklist-modal>.entry-checklist-form{padding:14px 12px 126px!important}.entry-photo-grid,.entry-checklist-summary,.entry-checks{grid-template-columns:1fr}.entry-photo figure,.entry-photo figure img{height:230px}.entry-checklist-intro aside{grid-template-columns:1fr}.entry-checklist-footer{position:sticky;bottom:0;margin:18px -12px -126px;padding:10px 12px;background:#fff;box-shadow:0 -5px 15px #0f172a22}}@media print{body.print-entry-checklist .app>aside,body.print-entry-checklist main>header{display:none!important}body.print-entry-checklist main>*:not(.entry-checklist-backdrop):not(style){display:none!important}body.print-entry-checklist .entry-checklist-backdrop{position:static!important;display:block!important;padding:0!important;background:#fff!important}body.print-entry-checklist .entry-checklist-modal{width:0!important;max-width:none!important;max-height:none!important;overflow:visible!important;border:0!important;box-shadow:none!important}body.print-entry-checklist .entry-checklist-modal>*:not(.entry-checklist-print-sheet):not(style){display:none!important}body.print-entry-checklist .entry-checklist-print-sheet{display:block!important;position:static!important;width:210mm!important;min-height:297mm!important;height:auto!important;box-sizing:border-box;padding:8mm!important;background:#fff!important;color:#111!important;font-family:Arial,sans-serif;overflow:visible!important}.entry-checklist-print-sheet *{box-sizing:border-box}.entry-checklist-print-head{display:flex;justify-content:space-between;gap:8mm;padding-bottom:3mm;border-bottom:1mm solid #df1823}.entry-checklist-print-head h1{margin:0;font-size:16pt}.entry-checklist-print-head p{margin:1mm 0 0;font-size:8pt}.entry-checklist-print-status{align-self:start;padding:2mm 3mm;border-radius:2mm;font-size:8pt;font-weight:900}.entry-checklist-print-status.ok{background:#e8f7ed!important;color:#08783b!important}.entry-checklist-print-status.attention{background:#fff7d7!important;color:#8a6200!important}.entry-checklist-print-data{display:grid;grid-template-columns:repeat(3,1fr);gap:2mm;margin:3mm 0}.entry-checklist-print-data span{padding:2mm;border:.25mm solid #cbd5df;font-size:7pt}.entry-checklist-print-data b{display:block;margin-bottom:.5mm;font-size:6pt;color:#526274}.entry-checklist-print-photos{display:grid;grid-template-columns:repeat(3,1fr);gap:3mm}.entry-checklist-print-photo{height:58mm;overflow:hidden;border:.25mm solid #cbd5df;break-inside:avoid}.entry-checklist-print-photo img{width:100%;height:49mm;object-fit:contain;background:#f5f7f9}.entry-checklist-print-photo b,.entry-checklist-print-photo small{display:block;padding:0 1.4mm;font-size:5.6pt;line-height:1.2}.entry-checklist-print-checks{display:grid;grid-template-columns:1fr 1fr;gap:3mm;margin-top:3mm;padding:2mm;border:.25mm solid #cbd5df;font-size:7pt;break-inside:avoid}.entry-checklist-print-checks p{margin:0 0 1mm}.entry-checklist-print-notes{margin-top:3mm;padding:2mm;border:.25mm solid #cbd5df;font-size:7pt;min-height:18mm;break-inside:avoid}.entry-checklist-print-notes b{display:block;margin-bottom:1mm}.entry-checklist-print-footer{margin-top:4mm;border-top:.25mm solid #cbd5df;padding-top:1.5mm;color:#526274;font-size:6pt;text-align:center}}
        `}</style>
        <style>{`
          .entry-photo-check-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;padding:14px}.entry-photo-check{display:flex;align-items:center;gap:9px;min-width:0;padding:10px;border:1px solid #d4dde7;border-radius:9px;background:#fff;cursor:pointer}.entry-photo-check.checked{border-color:#79c69b;background:#edf9f1}.entry-photo-check input{width:18px;height:18px;flex:0 0 auto}.entry-photo-check span{display:grid;gap:3px;min-width:0}.entry-photo-check b{font-size:12px}.entry-photo-check small{color:#617084;font-size:10px;line-height:1.2}@media(max-width:800px){.entry-photo-check-grid{grid-template-columns:1fr}}@media print{.entry-checklist-print-photo-checks{display:grid;grid-template-columns:repeat(3,1fr);gap:2mm;margin-top:3mm;padding:2mm;border:.25mm solid #cbd5df;font-size:7pt;break-inside:avoid}.entry-checklist-print-photo-checks h2{grid-column:1/-1;margin:0 0 .5mm;font-size:8pt}.entry-checklist-print-photo-checks span{padding:1.2mm;border:.25mm solid #d8e0e8;border-radius:1mm}.entry-checklist-print-photo-checks .ok{background:#e8f7ed!important;color:#08783b!important}.entry-checklist-print-photo-checks .pending{background:#f8fafc;color:#64748b}}
        `}</style>
        {!started ? <>
          <header><span><h2>Checklist de entrada do veículo</h2><p>Serviço aprovado — escolha se fará a conferência de entrada agora.</p></span><button onClick={close}>×</button></header>
          <section className="entry-checklist-intro"><p>O checklist confirma o estado do veículo antes do serviço sem armazenar imagens. Marque as fotos que foram tiradas e as proteções internas aplicadas. O resumo poderá ser salvo em PDF.</p><aside><span><b>Fotos confirmadas</b>Frente, traseira, laterais, rodas, painel, estepe e iluminação.</span><span><b>Sem envio de imagens</b>O sistema salva somente as marcações feitas.</span><span><b>Proteção</b>Volante e câmbio.</span></aside><footer><button className="skip" onClick={skipChecklist}>Não fazer agora</button><button className="primary" onClick={() => setStarted(true)}>Sim, fazer checklist de entrada</button></footer></section>
        </> : <>
          <header><span><h2>Checklist de entrada do veículo</h2><p>Marque cada foto depois de tirá-la. As imagens não são enviadas nem armazenadas.</p></span><button onClick={close}>×</button></header>
          <section className="entry-checklist-form">
            <div className="entry-checklist-summary"><span><small>CLIENTE</small><b>{appointment.client}</b></span><span><small>VEÍCULO</small><b>{appointment.vehicle || "Não informado"}</b></span><span><small>PLACA</small><b>{appointment.plate || "Não informada"}</b></span><span><small>RESPONSÁVEL</small><b>{currentUser}</b></span></div>
            <section className="entry-checklist-section"><h3>1. Fotos confirmadas</h3><p>Após tirar a foto solicitada, marque a confirmação abaixo. Nenhuma imagem será enviada ou armazenada.</p><div className="entry-photo-check-grid">{ENTRY_PHOTOS.map(([key,label]) => <label className={`entry-photo-check ${draft.photoChecks?.[key] ? 'checked' : ''}`} key={key}><input type="checkbox" checked={!!draft.photoChecks?.[key]} onChange={(event)=>setDraft({...draft,photoChecks:{...draft.photoChecks,[key]:event.target.checked}})}/><span><b>{draft.photoChecks?.[key] ? '✓ Foto retirada' : '○ Foto pendente'}</b><small>{label}</small></span></label>)}</div></section>
            <section className="entry-checklist-section"><h3>2. Proteção interna</h3><p>Confirme as proteções aplicadas antes de iniciar o serviço.</p><div className="entry-checks"><div className="entry-protections">{([['steering','Volante protegido'],['gear','Câmbio protegido']] as const).map(([key,label])=><label key={key}><input type="checkbox" checked={draft.protections[key]} onChange={(event)=>setDraft({...draft,protections:{...draft.protections,[key]:event.target.checked}})}/>{label}</label>)}</div></div></section>
            <section className="entry-checklist-section"><h3>3. Lataria e observações</h3><div className="entry-notes"><div className={`entry-checklist-status ${draft.notes.trim() ? 'attention' : 'ok'}`}>{draft.notes.trim() ? '⚠ Há observação registrada — aparecerá em amarelo no relatório.' : '✓ Sem observações — o relatório sairá com confirmação verde.'}</div><textarea value={draft.notes} onChange={(event)=>setDraft({...draft,notes:event.target.value})} placeholder="Descreva riscos, marcas na lataria ou qualquer observação encontrada na entrada."/></div></section>
            <footer className="entry-checklist-footer"><button onClick={()=>printWithTemporaryPage('print-entry-checklist','size:A4 portrait;margin:0')}>Imprimir / salvar PDF</button>{whatsappNumber && <button onClick={async()=>{await navigator.clipboard.writeText(`Olá, ${appointment.client}! Segue o checklist de entrada do seu veículo ${appointment.vehicle || ''}, placa ${appointment.plate || ''}.`);setCopied(true);window.open(`https://wa.me/${whatsappNumber}`,'_blank','noopener,noreferrer')}}>{copied ? 'Mensagem copiada ✓' : 'Abrir WhatsApp para enviar PDF'}</button>}<button className="primary" onClick={saveChecklist}>Salvar checklist e continuar</button></footer>
          </section>
        </>}
        <article className="entry-checklist-print-sheet">
          <header className="entry-checklist-print-head"><div><h1>MONOCENTER ALINHAMENTO TÉCNICO</h1><p>CHECKLIST DE ENTRADA DO VEÍCULO · {formatTime(draft.completedAt || draft.startedAt)}</p></div><span className={`entry-checklist-print-status ${draft.notes.trim() ? 'attention' : 'ok'}`}>{reportStatus}</span></header>
          <section className="entry-checklist-print-data"><span><b>CLIENTE</b>{appointment.client}</span><span><b>VEÍCULO / PLACA</b>{appointment.vehicle || 'Não informado'} · {appointment.plate || 'Não informada'}</span><span><b>RESPONSÁVEL</b>{draft.completedBy || currentUser}</span></section>
          <section className="entry-checklist-print-photo-checks"><h2>FOTOS CONFIRMADAS</h2>{ENTRY_PHOTOS.map(([key,label])=><span className={draft.photoChecks?.[key] ? 'ok' : 'pending'} key={key}>{draft.photoChecks?.[key] ? '✓' : '○'} {label}</span>)}</section>
          <section className="entry-checklist-print-checks"><div><p><b>PROTEÇÃO INTERNA</b></p><p>{draft.protections.steering ? '✓' : '○'} Volante protegido</p><p>{draft.protections.gear ? '✓' : '○'} Câmbio protegido</p></div><div><p><b>REGISTRO DE FOTOS</b></p><p>{Object.values(draft.photoChecks || {}).filter(Boolean).length} de {ENTRY_PHOTOS.length} fotos confirmadas</p><p>As imagens não foram armazenadas.</p></div></section>
          <section className="entry-checklist-print-notes"><b>OBSERVAÇÕES DE ENTRADA</b>{draft.notes.trim() || '✓ Nenhuma observação de lataria registrada na entrada.'}</section><footer className="entry-checklist-print-footer">Monocenter Alinhamento Técnico · Av. Itavuvu, 5341 · Sorocaba/SP</footer>
        </article>
      </div>
    </div>
  );
}
function Message({ text, phone = "", appointment = null, close, onSent, sent, closeAfterSent = false, sentLabel = "Orçamento enviado", approvalConfirmation = false, confirmationMessage = false, saveStatus = "saved" }: any) {
  const recipientPhone = String(appointment ? appointment.phone ?? "" : phone ?? "").trim(),
    normalizedPhone = recipientPhone.replace(/\D/g, ""),
    hasRecipient = !!appointment || !!recipientPhone,
    hasPhone = normalizedPhone.length > 0,
    whatsappNumber = normalizedPhone.length >= 10 && normalizedPhone.length <= 11
      ? `55${normalizedPhone}`
      : normalizedPhone,
    messageText = appointment && (confirmationMessage || approvalConfirmation) ? withServiceTime(text, appointment) : text,
    [copied, setCopied] = useState(false),
    [phoneCopied, setPhoneCopied] = useState(false),
    [markedSent, setMarkedSent] = useState(sent),
    [phoneCopyError, setPhoneCopyError] = useState(false);
  return (
    <div className="backdrop">
      <div className="messagebox">
        <style>{`.message-phone{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:12px 0;padding:10px 12px;border:1px solid #bfd0e3;border-radius:9px;background:#f3f8fd}.message-phone span{display:grid;gap:2px}.message-phone small{color:#5b6f82;font-weight:800}.message-phone b{font-size:16px;color:#172b44;letter-spacing:.03em}.message-phone button{flex:0 0 auto;border:1px solid #aabed2;border-radius:7px;padding:7px 9px;background:#fff;color:#172b44;font-size:11px;font-weight:900;cursor:pointer}.message-phone button:disabled{opacity:.55;cursor:not-allowed}.message-phone{flex-wrap:wrap}.message-phone span{flex:1 1 180px;min-width:0}.message-phone b{user-select:text;overflow-wrap:anywhere}.message-phone.missing-phone{border-color:#e1c38b;background:#fff7e8}.message-phone.missing-phone b{font-size:14px;color:#875b16}`}</style>
        <h2>{approvalConfirmation ? "Serviço aprovado — confirmação do agendamento" : confirmationMessage && hasRecipient ? "Confirmação do agendamento" : "Mensagem para WhatsApp"}</h2>
        {approvalConfirmation && <p role="status" style={{fontWeight:700,color:saveStatus === "error" ? "#b91c1c" : saveStatus === "pending" ? "#9a640e" : "#23713c"}}>
          {saveStatus === "saved" ? "✓ Agendamento aprovado e confirmado no banco." : saveStatus === "error" ? "Não foi possível confirmar a gravação. Aguarde a nova tentativa antes de enviar." : "Salvando o agendamento no banco. Aguarde a confirmação…"}
        </p>}
        <p>
          Copie e cole no WhatsApp. O sistema não enviará automaticamente.
        </p>
        {hasRecipient && <div className={`message-phone${hasPhone ? "" : " missing-phone"}`}>
          <span>
            <small>WHATSAPP DO CLIENTE</small>
            <b>{hasPhone ? recipientPhone : "WhatsApp não cadastrado"}</b>
            {!hasPhone && <small>Abra Editar no atendimento e cadastre o número do cliente.</small>}
            {phoneCopyError && <small role="alert">Não foi possível copiar automaticamente. Selecione e copie o número acima.</small>}
          </span>
          <button type="button" disabled={!hasPhone} onClick={async () => {
            try {
              await navigator.clipboard.writeText(recipientPhone);
              setPhoneCopied(true);
              setPhoneCopyError(false);
            } catch {
              setPhoneCopyError(true);
            }
          }}>
            {phoneCopied ? "Número copiado ✓" : "Copiar número"}
          </button>
        </div>}
        <textarea readOnly value={messageText} />
        <footer>
          <button onClick={close}>Fechar</button>
          <button
            className="primary"
            disabled={saveStatus !== "saved"}
            onClick={async () => {
              await navigator.clipboard.writeText(messageText);
              setCopied(true);
            }}
          >
            {copied ? "Copiado ✓" : "Copiar mensagem"}
          </button>
          {whatsappNumber && <button disabled={saveStatus !== "saved"} onClick={async () => {
            await navigator.clipboard.writeText(messageText);
            setCopied(true);
            window.open(`https://wa.me/${whatsappNumber}`, "_blank", "noopener,noreferrer");
          }}>
            Copiar e abrir WhatsApp
          </button>}
          {onSent && (
            <button
              className="sent-action"
              disabled={markedSent}
              onClick={() => {
                onSent();
                setMarkedSent(true);
                if (closeAfterSent) close();
              }}
            >
              {markedSent ? `${sentLabel} ✓` : "Marcar como enviado"}
            </button>
          )}
        </footer>
      </div>
    </div>
  );
}
function ManualQuotePrintSheet({
  appointment,
  parts,
  selectedServices,
  serviceQty,
  servicePrices,
  serviceCourtesy,
  manualServices,
  roundStep,
}: any) {
  const quoteParts = (parts ?? []).filter(
      (part: any) => String(part.item ?? "").trim() && Number(part.qty) > 0,
    ),
    printDate = new Date().toLocaleDateString("pt-BR"),
    labor = [
      ...(selectedServices ?? []).map((index: number) => ({
        name: SERVICES[index]?.[0] ?? "Serviço",
        qty: serviceQty?.[index] ?? 0,
        unitValue: servicePrice(index, servicePrices, serviceCourtesy),
        complimentary: serviceIsComplimentary(index, serviceCourtesy),
      })),
      ...(manualServices ?? [])
        .filter((service: any) => service.name?.trim())
        .map((service: any) => ({
          name: service.name,
          qty: Number(service.qty) || 0,
          unitValue: Number(service.value) || 0,
          complimentary: false,
        })),
    ];
  return (
    <section className="manual-quote-print-sheet">
      <style>{`
        .manual-quote-print-sheet{display:none}
        @media print{
          body.print-manual-quote,body.print-manual-quote .app,body.print-manual-quote main{margin:0!important;min-height:0!important;padding:0!important;background:#fff!important}
          body.print-manual-quote .app>aside,body.print-manual-quote main>header,body.print-manual-quote main>*{display:none!important}
          body.print-manual-quote main>.manual-quote-print-sheet{display:flex!important;min-height:255mm;box-sizing:border-box;flex-direction:column;font-family:Arial,sans-serif;color:#172033}
          body.print-manual-quote .manual-quote-sheet-head{display:flex;align-items:flex-start;justify-content:space-between;gap:14px;border-bottom:3px solid #111c29;padding:0 0 6px}
          body.print-manual-quote .manual-quote-sheet-head img{width:125px;height:auto}
          body.print-manual-quote .manual-quote-sheet-head>div{display:grid;justify-items:end;gap:3px;font-size:11px}
          body.print-manual-quote .manual-quote-sheet-head small{font-weight:700}
          body.print-manual-quote .manual-quote-sheet-head b{border-bottom:1px solid #172b44;padding-bottom:1px;color:#172b44;font-size:13px}
          body.print-manual-quote .manual-quote-client-band{display:grid;grid-template-columns:1.2fr 1fr .55fr;gap:22px;margin-top:14px;padding:12px;background:#f3f5f7}
          body.print-manual-quote .manual-quote-client-band>div{display:grid;gap:4px}
          body.print-manual-quote .manual-quote-client-band>div:last-child{justify-items:start}
          body.print-manual-quote .manual-quote-client-band small{color:#718096;font-size:10px}
          body.print-manual-quote .manual-quote-client-band b{font-size:12px}
          body.print-manual-quote .manual-quote-client-band span{color:#718096;font-size:10px}
          body.print-manual-quote .manual-quote-sheet-badge{display:inline-block;margin-top:10px;padding:4px 8px;background:#f6cf2d;color:#172033;font-size:10px;font-weight:900;letter-spacing:.05em}
          body.print-manual-quote .manual-quote-print-sheet h2{margin:17px 0 7px;font-size:13px;color:#172b44;text-transform:uppercase}
          body.print-manual-quote .manual-quote-print-sheet table{width:100%;border-collapse:collapse;font-size:10px;break-inside:auto;page-break-inside:auto}
          body.print-manual-quote .manual-quote-print-sheet th{padding:7px 5px;background:#172b44!important;color:#fff!important;text-align:left}
          body.print-manual-quote .manual-quote-print-sheet td{height:28px;padding:5px;border:1px solid #bfc9d5;vertical-align:top}
          body.print-manual-quote .manual-quote-print-sheet thead{display:table-header-group}
          body.print-manual-quote .manual-quote-print-sheet tr{break-inside:avoid;page-break-inside:avoid}
          body.print-manual-quote .manual-quote-print-sheet td small{display:block;margin-top:2px;color:#64748b}
          body.print-manual-quote .manual-quote-empty{text-align:center;color:#64748b;font-style:italic}
          body.print-manual-quote .manual-quote-note{margin-top:14px;padding:8px;border:1px solid #cfd8e3;border-radius:4px;font-size:10px}
          body.print-manual-quote .manual-quote-writing-lines{display:grid;gap:8px;margin-top:7px}
          body.print-manual-quote .manual-quote-writing-lines span{display:block;border-bottom:1px solid #9eabb9;height:12px}
          body.print-manual-quote .manual-quote-sign{display:grid;grid-template-columns:1fr 1fr;gap:35px;margin-top:auto;padding-top:18px;font-size:10px;text-align:center;break-inside:avoid;page-break-inside:avoid}
          body.print-manual-quote .manual-quote-sign span{border-top:1px solid #172033;padding-top:5px}
        }
      `}</style>
      <header className="manual-quote-sheet-head">
        <img src="/logo-monocenter.jpg" alt="Monocenter" />
        <div>
          <small>{printDate}</small>
          <b>{appointment?.plate || "SEM PLACA"}</b>
        </div>
      </header>
      <section className="manual-quote-client-band">
        <div><small>CLIENTE</small><b>{appointment?.client || "Não informado"}</b><span>{appointment?.phone || "Telefone não informado"}</span></div>
        <div><small>VEÍCULO</small><b>{appointment?.vehicle || "Não informado"}</b><span>Km {appointment?.km || "não informado"}</span></div>
        <div><small>PLACA</small><b>{appointment?.plate || "Não informada"}</b><span>Veículo do atendimento</span></div>
      </section>
      <strong className="manual-quote-sheet-badge">ORÇAMENTO PARA COTAÇÃO</strong>
      <h2>Peças selecionadas</h2>
      <table>
        <thead><tr><th>Qtd.</th><th>Peça / marca</th><th>Fornecedor</th><th>Código</th><th>Custo cotado</th><th>Venda</th></tr></thead>
        <tbody>
          {quoteParts.length ? quoteParts.map((part: any, index: number) => (
            <tr key={`${part.item}-${index}`}><td>{quantityValue(Number(part.qty) || 0)}</td><td><b>{part.item}</b>{part.brand && <small>{part.brand}</small>}</td><td>{part.supplier}</td><td>{part.code}</td><td>{Number(part.cost) > 0 ? brl(Number(part.cost)) : ""}</td><td>{saleOf(part, roundStep) > 0 ? brl(saleOf(part, roundStep)) : ""}</td></tr>
          )) : <tr><td colSpan={6} className="manual-quote-empty">Nenhuma peça selecionada para orçamento.</td></tr>}
        </tbody>
      </table>
      <h2>Serviços e mão de obra</h2>
      <table>
        <thead><tr><th>Qtd.</th><th>Serviço / mão de obra</th><th>Valor unit.</th><th>Total</th><th>Observação</th></tr></thead>
        <tbody>
          {labor.length ? labor.map((service: any, index: number) => (
            <tr key={`${service.name}-${index}`}><td>{quantityValue(Number(service.qty) || 0)}</td><td><b>{service.name}</b></td><td>{service.complimentary ? "Cortesia" : service.unitValue > 0 ? brl(service.unitValue) : ""}</td><td>{service.complimentary ? "Cortesia" : service.unitValue > 0 ? brl((Number(service.qty) || 0) * service.unitValue) : ""}</td><td></td></tr>
          )) : <tr><td colSpan={5} className="manual-quote-empty">Nenhum serviço ou mão de obra selecionado.</td></tr>}
        </tbody>
      </table>
      <div className="manual-quote-note"><b>Observações / anotações da cotação:</b><div className="manual-quote-writing-lines"><span></span><span></span><span></span><span></span><span></span></div></div>
      <footer className="manual-quote-sign"><span>Responsável pela cotação</span><span>Conferência</span></footer>
    </section>
  );
}
function InvoicePreparationPrintSheet({
  appointment,
  parts,
  selectedServices,
  serviceQty,
  servicePrices,
  serviceCourtesy,
  manualServices,
  roundStep,
}: any) {
  if (!appointment) return null;
  const productRows = (parts ?? []).filter(
      (part: any) => String(part.item ?? "").trim() && Number(part.qty) > 0,
    ),
    serviceRows = [
      ...(selectedServices ?? []).map((index: number) => ({
        name: SERVICES[index]?.[0] ?? "Serviço",
        qty: serviceQty?.[index] ?? 0,
        unitValue: servicePrice(index, servicePrices, serviceCourtesy),
        complimentary: serviceIsComplimentary(index, serviceCourtesy),
      })),
      ...(manualServices ?? [])
        .filter((service: any) => service.name?.trim())
        .map((service: any) => ({
          name: service.name,
          qty: Number(service.qty) || 0,
          unitValue: Number(service.value) || 0,
          complimentary: false,
        })),
    ],
    appointmentDate = appointment.date
      ? new Date(`${appointment.date}T12:00:00`).toLocaleDateString("pt-BR")
      : new Date().toLocaleDateString("pt-BR");
  return (
    <section className="invoice-preparation-print-sheet" aria-hidden="true">
      <style>{`
        .invoice-preparation-print-sheet{display:none}
        @media print{
          body.print-invoice-preparation,body.print-invoice-preparation .app,body.print-invoice-preparation main{margin:0!important;min-height:0!important;padding:0!important;background:#fff!important}
          body.print-invoice-preparation .app>aside,body.print-invoice-preparation main>header,body.print-invoice-preparation main>*:not(.invoice-preparation-print-sheet):not(style){display:none!important}
          body.print-invoice-preparation main>.invoice-preparation-print-sheet{display:block!important;width:210mm!important;min-height:297mm!important;box-sizing:border-box!important;margin:0!important;padding:8mm 9mm!important;background:#fff!important;color:#172033!important;font-family:Arial,sans-serif!important}
          body.print-invoice-preparation .invoice-note-head{display:grid!important;grid-template-columns:43mm 1fr 38mm!important;align-items:stretch!important;gap:3mm!important;padding:0 0 3mm!important;border-bottom:.8mm solid #d71920!important}
          body.print-invoice-preparation .invoice-note-head img{width:40mm!important;height:20mm!important;object-fit:contain!important;align-self:center!important}
          body.print-invoice-preparation .invoice-note-head>div{display:grid!important;align-content:center!important;padding:2.5mm 4mm!important;border:1px solid #b8c6d4!important;background:#edf3f8!important;text-align:center!important}
          body.print-invoice-preparation .invoice-note-head h1{margin:0!important;font-size:13pt!important;line-height:1.15!important}
          body.print-invoice-preparation .invoice-note-head p{margin:1mm 0 0!important;font-size:6.8pt!important}
          body.print-invoice-preparation .invoice-note-badge{display:grid!important;place-items:center!important;border:1px solid #d6a800!important;border-radius:2mm!important;background:#fff1b8!important;color:#5c4700!important;font-size:9pt!important;font-weight:900!important;line-height:1.25!important;text-align:center!important}
          body.print-invoice-preparation .invoice-note-data{display:grid!important;grid-template-columns:1.2fr 1fr .7fr!important;gap:2mm!important;margin:3mm 0!important}
          body.print-invoice-preparation .invoice-note-data>div{min-height:12mm!important;padding:2mm 2.5mm!important;border:.25mm solid #b9c9d9!important;border-radius:1mm!important;background:#fff!important}
          body.print-invoice-preparation .invoice-note-data small{display:block!important;margin-bottom:1mm!important;color:#526274!important;font-size:6pt!important;font-weight:900!important;text-transform:uppercase!important}
          body.print-invoice-preparation .invoice-note-data b{display:block!important;font-size:9pt!important;overflow-wrap:anywhere!important}
          body.print-invoice-preparation .invoice-note-fill{display:block!important;min-height:4mm!important;border-bottom:.25mm solid #526274!important}
          body.print-invoice-preparation .invoice-preparation-print-sheet h2{margin:4mm 0 1.7mm!important;padding:2mm 2.5mm!important;border-left:2mm solid #d71920!important;background:#f1f4f7!important;color:#172033!important;font-size:9.5pt!important;text-transform:uppercase!important}
          body.print-invoice-preparation .invoice-preparation-print-sheet table{width:100%!important;border-collapse:collapse!important;font-size:7.6pt!important;table-layout:fixed!important}
          body.print-invoice-preparation .invoice-preparation-print-sheet thead{display:table-header-group!important}
          body.print-invoice-preparation .invoice-preparation-print-sheet th{padding:1.8mm!important;background:#172b44!important;color:#fff!important;text-align:left!important;font-size:6.8pt!important}
          body.print-invoice-preparation .invoice-preparation-print-sheet td{height:9mm!important;padding:1.5mm!important;border:.25mm solid #b9c9d9!important;vertical-align:middle!important;line-height:1.18!important}
          body.print-invoice-preparation .invoice-preparation-print-sheet tr{break-inside:avoid!important;page-break-inside:avoid!important}
          body.print-invoice-preparation .invoice-preparation-print-sheet td b,body.print-invoice-preparation .invoice-preparation-print-sheet td small{display:block!important}
          body.print-invoice-preparation .invoice-preparation-print-sheet td small{margin-top:.5mm!important;color:#617084!important;font-size:6.1pt!important}
          body.print-invoice-preparation .invoice-note-blank{background:repeating-linear-gradient(to bottom,#fff 0,#fff 6mm,#edf1f5 6.15mm,#fff 6.35mm)!important}
          body.print-invoice-preparation .invoice-note-empty{text-align:center!important;color:#64748b!important;font-style:italic!important}
          body.print-invoice-preparation .invoice-note-footer{display:grid!important;grid-template-columns:1fr 1fr!important;gap:4mm!important;margin-top:4mm!important;padding-top:2.5mm!important;border-top:.25mm solid #b9c9d9!important;font-size:7pt!important}
          body.print-invoice-preparation .invoice-note-footer span{display:block!important;min-height:8mm!important;border-bottom:.25mm solid #526274!important}
          body.print-invoice-preparation .invoice-note-warning{margin-top:4mm!important;padding:2mm 2.5mm!important;border:.25mm solid #e6cf7c!important;border-radius:1mm!important;background:#fff9df!important;color:#624d00!important;font-size:6.8pt!important;line-height:1.3!important}
        }
      `}</style>
      <header className="invoice-note-head">
        <img src="/logo-monocenter.jpg" alt="Monocenter" />
        <div>
          <h1>MONOCENTER ALINHAMENTO TÉCNICO</h1>
          <p>Av. Itavuvu, 5341 · Jd. Santa Cecília · Sorocaba/SP · WhatsApp (15) 99657-4741</p>
        </div>
        <strong className="invoice-note-badge">FOLHA PARA<br />EMISSÃO DA NOTA</strong>
      </header>
      <div className="invoice-note-data">
        <div><small>Cliente</small><b>{appointment.client || "Não informado"}</b></div>
        <div><small>Veículo / modelo</small><b>{appointment.vehicle || "Não informado"}</b></div>
        <div><small>Placa</small><b>{appointment.plate || "Não informada"}</b></div>
        <div><small>Data do atendimento</small><b>{appointmentDate}</b></div>
        <div><small>Nota fiscal nº</small><b className="invoice-note-fill"></b></div>
        <div><small>Emitida por</small><b className="invoice-note-fill"></b></div>
      </div>
      <h2>Produtos / peças do orçamento</h2>
      <table>
        <thead><tr><th style={{ width: "8%" }}>Qtd.</th><th style={{ width: "34%" }}>Produto / marca</th><th style={{ width: "18%" }}>Código do produto</th><th style={{ width: "20%" }}>Fornecedor</th><th style={{ width: "20%" }}>Valor unitário de venda</th></tr></thead>
        <tbody>
          {productRows.length ? productRows.map((part: any, index: number) => (
            <tr key={`${part.item}-${index}`}><td>{quantityValue(Number(part.qty) || 0)}</td><td><b>{part.item}</b>{part.brand && <small>{part.brand}</small>}</td><td className={part.code ? "" : "invoice-note-blank"}>{part.code || ""}</td><td className="invoice-note-blank"></td><td>{brl(saleOf(part, roundStep))}</td></tr>
          )) : <tr><td colSpan={5} className="invoice-note-empty">Nenhum produto ou peça selecionado no orçamento.</td></tr>}
        </tbody>
      </table>
      <h2>Serviços / mão de obra</h2>
      <table>
        <thead><tr><th style={{ width: "10%" }}>Qtd.</th><th style={{ width: "50%" }}>Serviço</th><th style={{ width: "20%" }}>Valor unitário</th><th style={{ width: "20%" }}>Valor total</th></tr></thead>
        <tbody>
          {serviceRows.length ? serviceRows.map((service: any, index: number) => (
            <tr key={`${service.name}-${index}`}><td>{quantityValue(Number(service.qty) || 0)}</td><td><b>{service.name}</b></td><td>{service.complimentary ? "Cortesia · R$ 0,00" : brl(service.unitValue)}</td><td>{service.complimentary ? "Cortesia · R$ 0,00" : brl((Number(service.qty) || 0) * service.unitValue)}</td></tr>
          )) : <tr><td colSpan={4} className="invoice-note-empty">Nenhum serviço ou mão de obra selecionado.</td></tr>}
        </tbody>
      </table>
      <div className="invoice-note-warning"><b>Preenchimento manual:</b> os códigos já cadastrados no orçamento aparecem nesta folha. Informe o fornecedor e, se necessário, os códigos ainda não preenchidos; isso não altera o orçamento do cliente.</div>
      <footer className="invoice-note-footer"><span>Conferido por</span><span>Observação / referência da nota</span></footer>
    </section>
  );
}
function AttendanceEvaluationWorksheet({ appointment }: { appointment: Appt | null }) {
  if (!appointment) return null;
  const columns = [
    ITEMS.slice(0, Math.ceil(ITEMS.length / 2)),
    ITEMS.slice(Math.ceil(ITEMS.length / 2)),
  ];
  return (
    <section className="attendance-evaluation-worksheet" aria-hidden="true">
      <style>{`
        .attendance-evaluation-worksheet{display:none}
        @media print{
          body.print-attendance-evaluation .app>aside,
          body.print-attendance-evaluation main>header,
          body.print-attendance-evaluation main>:not(.attendance-evaluation-worksheet){display:none!important}
          body.print-attendance-evaluation .app,body.print-attendance-evaluation main{display:block!important;margin:0!important;padding:0!important;background:#fff!important}
          body.print-attendance-evaluation .attendance-evaluation-worksheet,
          body.print-attendance-evaluation .attendance-evaluation-worksheet *{visibility:visible!important}
          body.print-attendance-evaluation .attendance-evaluation-worksheet{display:block!important;position:fixed!important;inset:0!important;width:210mm!important;height:297mm!important;box-sizing:border-box!important;padding:9mm 10mm!important;background:#fff!important;color:#162335!important;font-family:Arial,sans-serif!important}
          .attendance-evaluation-worksheet .ae-head{display:grid!important;grid-template-columns:34mm 1fr 33mm!important;gap:3mm!important;align-items:stretch!important;padding-bottom:3mm!important;border-bottom:.45mm solid #cbd5df!important}
          .attendance-evaluation-worksheet .ae-head img{width:31mm!important;height:19mm!important;object-fit:contain!important;align-self:center!important}
          .attendance-evaluation-worksheet .ae-title{display:grid!important;place-items:center!important;padding:2.5mm 4mm!important;border:1px solid #b9c9d9!important;border-radius:1.5mm!important;background:#edf3f8!important;text-align:center!important}
          .attendance-evaluation-worksheet .ae-title strong{font-size:12pt!important}.attendance-evaluation-worksheet .ae-title small{margin-top:.8mm!important;font-size:6.5pt!important}
          .attendance-evaluation-worksheet .ae-badge{display:grid!important;place-items:center!important;border:1px solid #d6a800!important;border-radius:1.5mm!important;background:#fff1b8!important;color:#5c4700!important;font-size:10pt!important;font-weight:900!important;text-align:center!important}
          .attendance-evaluation-worksheet .ae-document-title{margin:2mm 0!important;padding:1mm 2mm!important;border:1px solid #cbd5df!important;border-radius:1.2mm!important;background:#f4f7fa!important;color:#42536a!important;font-size:7.5pt!important;font-weight:900!important;text-align:center!important;letter-spacing:.12mm!important}
          .attendance-evaluation-worksheet .ae-client{display:grid!important;grid-template-columns:1.1fr 1.2fr .7fr!important;gap:2mm!important;margin-bottom:3mm!important}
          .attendance-evaluation-worksheet .ae-client div{min-height:11mm!important;padding:1.7mm 2.5mm!important;border:1px solid #b9c9d9!important;border-radius:1.2mm!important;background:#fff!important}
          .attendance-evaluation-worksheet .ae-client small{display:block!important;color:#526274!important;font-size:6.4pt!important;font-weight:900!important;text-transform:uppercase!important}.attendance-evaluation-worksheet .ae-client b{display:block!important;margin-top:1mm!important;font-size:10pt!important;overflow-wrap:anywhere!important}
          .attendance-evaluation-worksheet .ae-instruction{margin:0 0 2.5mm!important;padding:1.8mm 3mm!important;border-left:2mm solid #d1a300!important;background:#fff8d7!important;color:#5f4700!important;font-size:8.4pt!important;line-height:1.3!important}
          .attendance-evaluation-worksheet .ae-columns{display:grid!important;grid-template-columns:1fr 1fr!important;gap:3mm!important}.attendance-evaluation-worksheet .ae-list{width:100%!important;border-collapse:collapse!important;table-layout:fixed!important}.attendance-evaluation-worksheet .ae-list th{padding:1.4mm 1.8mm!important;border:1px solid #aebdca!important;background:#eef3f7!important;color:#273c53!important;font-size:7.3pt!important;text-align:left!important}.attendance-evaluation-worksheet .ae-list th:first-child{width:8mm!important;text-align:center!important}.attendance-evaluation-worksheet .ae-list th:last-child{width:34mm!important}.attendance-evaluation-worksheet .ae-list td{height:6.4mm!important;padding:1mm 1.8mm!important;border:1px solid #c9d4dd!important;font-size:8.1pt!important;line-height:1.12!important;vertical-align:middle!important}.attendance-evaluation-worksheet .ae-list td:first-child{text-align:center!important;font-weight:900!important;color:#42536a!important}.attendance-evaluation-worksheet .ae-list td:nth-child(2){font-weight:750!important}
          .attendance-evaluation-worksheet .ae-footer{margin-top:3mm!important;padding:2mm 2.5mm!important;border:1px solid #c9d4dd!important;border-radius:1.2mm!important;color:#526274!important;font-size:7.2pt!important}.attendance-evaluation-worksheet .ae-footer span{display:inline-block!important;min-width:55mm!important;margin-left:2mm!important;border-bottom:.35mm solid #718196!important}@page{size:A4 portrait;margin:0}
        }
      `}</style>
      <header className="ae-head">
        <img src="/logo-monocenter.jpg" alt="Monocenter" />
        <div className="ae-title"><strong>MONOCENTER ALINHAMENTO TÉCNICO</strong><small>Av. Itavuvu, 5341 · Jd. Santa Cecília · Sorocaba/SP · WhatsApp (15) 99657-4741</small></div>
        <strong className="ae-badge">AVALIAÇÃO<br />TÉCNICA</strong>
      </header>
      <div className="ae-document-title">FICHA DE AVALIAÇÃO — PREENCHIMENTO MANUAL</div>
      <div className="ae-client">
        <div><small>Cliente</small><b>{appointment.client || "Não informado"}</b></div>
        <div><small>Veículo / modelo</small><b>{appointment.vehicle || "Não informado"}</b></div>
        <div><small>Placa</small><b>{appointment.plate || "____________"}</b></div>
      </div>
      <p className="ae-instruction">Marque ou escreva a observação encontrada ao lado de cada peça. Use o espaço em branco para orientar o orçamento ou a execução do serviço.</p>
      <div className="ae-columns">
        {columns.map((items, columnIndex) => <table className="ae-list" key={columnIndex}><thead><tr><th>Nº</th><th>Peça / componente avaliado</th><th>Anotação</th></tr></thead><tbody>{items.map((item, itemIndex) => <tr key={item}><td>{columnIndex * Math.ceil(ITEMS.length / 2) + itemIndex + 1}</td><td>{item}</td><td></td></tr>)}</tbody></table>)}
      </div>
      <footer className="ae-footer">Avaliador: <span></span> Data: <span></span></footer>
    </section>
  );
}
function PreAttendancePrintSheet({
  appointment,
  appointments = [],
  showBudgetValues = false,
  roundStep = 5,
}: {
  appointment: Appt | null;
  appointments?: Appt[];
  showBudgetValues?: boolean;
  roundStep?: number;
}) {
  if (!appointment) return null;
  const scheduledDate = appointment.date
    ? new Date(`${appointment.date}T12:00:00`).toLocaleDateString("pt-BR")
    : "Não informada";
  const serviceLabels: Record<string, string> = {
    gabaritagem: "Avaliação gabaritagem",
    pecas: "Avaliação Peças Suspensão",
    alinhamento_3d: "Alinhamento de direção 3D",
    alinhamento_3d_gabaritagem: "Alinhamento 3D e avaliação gabaritagem",
    alinhamento_balanceamento: "Alinhamento e balanceamento",
    alinhamento_balanceamento_suspensao: "Alinhamento, balanceamento e suspensão",
    alinhamento_balanceamento_montagem:
      "Alinhamento, balanceamento e montagem",
    servicos: "Serviços gerais",
  };
  const plannedService =
    serviceLabels[appointment.appointmentServiceType || ""] ||
    (appointment.type === "revisao"
      ? "Revisão de 30 dias"
      : appointment.type === "retorno"
        ? "Retorno"
        : appointment.type === "garantia"
          ? "Garantia"
          : "Avaliação / orçamento");
  const serviceBanner = (() => {
    if (appointment.type === "revisao")
      return { label: "REVISÃO 30 DIAS", tone: "revisao" };
    if (appointment.type === "retorno")
      return { label: "RETORNO", tone: "retorno" };
    if (appointment.type === "garantia")
      return { label: "GARANTIA", tone: "garantia" };
    if (appointment.status === "servico") {
      const isGabaritagem =
        appointment.appointmentServiceType === "gabaritagem" ||
        appointment.appointmentServiceType === "alinhamento_3d_gabaritagem";
      const isAlignment = [
        "alinhamento_3d",
        "alinhamento_balanceamento",
        "alinhamento_balanceamento_suspensao",
        "alinhamento_balanceamento_montagem",
      ].includes(appointment.appointmentServiceType || "");
      return {
        label: appointmentServiceTypeLabel(appointment).toLocaleUpperCase("pt-BR"),
        tone: isGabaritagem ? "gabaritagem" : isAlignment ? "alinhamento" : "servico",
      };
    }
    if (appointment.appointmentServiceType === "gabaritagem")
      return { label: "AVALIAÇÃO GABARITAGEM", tone: "gabaritagem" };
    if (appointment.appointmentServiceType === "alinhamento_3d_gabaritagem")
      return { label: "ALINHAMENTO 3D E AVALIAÇÃO GABARITAGEM", tone: "gabaritagem" };
    if (appointment.appointmentServiceType === "pecas")
      return { label: "AVALIAÇÃO PEÇAS SUSPENSÃO", tone: "pecas" };
    if (appointment.appointmentServiceType === "servicos")
      return { label: "ORÇAMENTO: SERVIÇOS", tone: "servicos" };
    if (
      appointment.appointmentServiceType === "alinhamento_balanceamento" ||
      appointment.appointmentServiceType === "alinhamento_balanceamento_suspensao" ||
      appointment.appointmentServiceType === "alinhamento_3d" ||
      appointment.appointmentServiceType ===
        "alinhamento_balanceamento_montagem"
    )
      return { label: plannedService.toLocaleUpperCase("pt-BR"), tone: "alinhamento" };
    return { label: `ORÇAMENTO: ${plannedService.toLocaleUpperCase("pt-BR")}`, tone: "orcamento" };
  })();
  // Mesmo quando não foi digitado um relato livre, a recepção precisa saber
  // qual foi o serviço que o cliente solicitou ao fazer o agendamento.
  const preAttendanceCustomerReport = [
    `Serviço solicitado: ${plannedService}.`,
    appointment.note?.trim()
      ? `Observação do cliente: ${appointment.note.trim()}`
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");
  // Em revisões e retornos, a recepção vê o que foi executado no último
  // atendimento, somente como descrição e sem valores.
  const reviewReferenceId = appointment.review?.previousId;
  const sameVehicleOrClient = (item: Appt) => {
    const plateMatches = !!appointment.plate && item.plate === appointment.plate;
    const clientMatches = !!appointment.client && normalizeSearch(item.client || "") === normalizeSearch(appointment.client || "");
    const vehicleMatches = !!appointment.vehicle && normalizeSearch(item.vehicle || "") === normalizeSearch(appointment.vehicle || "");
    return plateMatches || (clientMatches && vehicleMatches);
  };
  const previousCompletedServices = appointments
    .filter((item) => item.id !== appointment.id && item.status === "servico" && sameVehicleOrClient(item) && (!appointment.date || item.date <= appointment.date))
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
  const lastCompletedService = previousCompletedServices.find((item) => item.id === reviewReferenceId) ?? previousCompletedServices[0];
  const lastServiceDescriptions = lastCompletedService
    ? [
        ...(lastCompletedService.budget?.parts ?? [])
          .filter((part: any) => String(part?.item ?? "").trim() && Number(part?.qty) > 0)
          .map((part: any) => `${quantityValue(Number(part.qty) || 0)}x ${part.item}${part.brand ? ` · ${part.brand}` : ""}`),
        ...(lastCompletedService.budget?.selectedServices ?? []).map((index: number) => {
          const quantity = Number(lastCompletedService.budget?.serviceQty?.[index] ?? 0);
          return `${quantityValue(quantity || 1)}x ${SERVICES[index]?.[0] ?? "Serviço"}`;
        }),
        ...(lastCompletedService.budget?.manualServices ?? [])
          .filter((service: any) => String(service?.name ?? "").trim())
          .map((service: any) => `${quantityValue(Number(service.qty) || 1)}x ${service.name}`),
      ]
    : [];
  // Quando o cliente já aprovou e apenas agendou para outro dia, a recepção
  // precisa conferir na chegada exatamente quais itens foram combinados.
  // A ficha mostra somente descrição e quantidade, nunca valores.
  const approvedBudgetItems = appointment.budget
    ? [
        ...(appointment.budget.parts ?? [])
          .filter((part: any) => String(part?.item ?? "").trim() && Number(part?.qty) > 0)
          .map((part: any) => ({
            description: `${quantityValue(Number(part.qty) || 0)}x ${part.item}${part.brand ? ` · ${part.brand}` : ""}`,
            value: (Number(part.qty) || 0) * saleOf(part, roundStep),
          })),
        ...(appointment.budget.selectedServices ?? []).map((index: number) => {
          const quantity = Number(appointment.budget?.serviceQty?.[index] ?? 0);
          return {
            description: `${quantityValue(quantity || 1)}x ${SERVICES[index]?.[0] ?? "Serviço"}`,
            value: (quantity || 1) * servicePrice(index, appointment.budget?.servicePrices, appointment.budget?.serviceCourtesy),
          };
        }),
        ...(appointment.budget.manualServices ?? [])
          .filter((service: any) => String(service?.name ?? "").trim())
          .map((service: any) => ({
            description: `${quantityValue(Number(service.qty) || 1)}x ${service.name}`,
            value: (Number(service.qty) || 1) * (Number(service.value) || 0),
          })),
      ]
    : [];
  const isApprovedPreAttendance = appointment.status === "servico" || !!appointment.serviceScheduled;
  const showApprovedBudgetOnPreAttendance = isApprovedPreAttendance && approvedBudgetItems.length > 0;
  // Para listas extensas, duas duplas de colunas tornam a impressão mais compacta.
  const budgetColumns = approvedBudgetItems.length >= 16 ? 2 : 1;
  const budgetPrintRows = Array.from({ length: Math.ceil(approvedBudgetItems.length / budgetColumns) }, (_, index) =>
    Array.from({ length: budgetColumns }, (_, column) => approvedBudgetItems[index * budgetColumns + column]));
  const maintenanceRecords = normalizePreviousMaintenance(appointment.previousMaintenance);
  const maintenancePrintRows = [...maintenanceRecords,
    ...Array.from({ length: Math.max(0, 4 - maintenanceRecords.length) }, () => ({ date: "", km: "", services: "" }))];
  const approvedBudgetTotal = approvedBudgetItems.reduce(
    (total, item) => total + Number(item.value || 0),
    0,
  );
  const compactPreAttendance = (showApprovedBudgetOnPreAttendance && approvedBudgetItems.length >= 8) ||
    ((appointment.type === "revisao" || appointment.type === "retorno") && lastServiceDescriptions.length >= 10);
  return (
    <section className={`pre-attendance-print-sheet${isApprovedPreAttendance ? " approved-pre-attendance" : ""}${compactPreAttendance ? " compact-pre-attendance" : ""}`} aria-hidden="true">
      <style>{`
        .pre-attendance-print-sheet{display:none}
        @media print{
          body.print-pre-attendance .app>aside,
          body.print-pre-attendance main>header,
          body.print-pre-attendance main>:not(.pre-attendance-print-sheet){display:none!important}
          @page monocenter-pre-attendance{size:A4 portrait;margin:8mm 10mm}
          body.print-pre-attendance,body.print-pre-attendance .app,body.print-pre-attendance .app>main{display:block!important;position:static!important;margin:0!important;padding:0!important;width:100%!important;max-width:none!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;background:#fff!important}
          body.print-pre-attendance .pre-attendance-print-sheet,
          body.print-pre-attendance .pre-attendance-print-sheet *{visibility:visible!important}
          body.print-pre-attendance .pre-attendance-print-sheet{display:block!important;position:static!important;page:monocenter-pre-attendance!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;box-sizing:border-box!important;margin:0!important;padding:0!important;background:#fff!important;color:#162335!important;font-family:Arial,sans-serif!important;print-color-adjust:exact!important;-webkit-print-color-adjust:exact!important}
          .pre-attendance-head{position:relative!important;z-index:5!important;display:grid!important;grid-template-columns:40mm 1fr 34mm!important;align-items:stretch!important;gap:3mm!important;min-height:25mm!important;margin:0!important;padding:0 0 4mm!important;border:0!important;border-bottom:.45mm solid #d5dde6!important;background:#fff!important}
          .pre-attendance-head img{width:36mm!important;height:22mm!important;object-fit:contain!important;align-self:center!important}
          .pre-attendance-title{display:grid!important;align-content:center!important;padding:3mm 5mm!important;border:1px solid #b9c9d9!important;background:#edf3f8!important;text-align:center!important}.pre-attendance-title h1{margin:0!important;font-size:15pt!important}.pre-attendance-title p{margin:1.4mm 0 0!important;font-size:7.5pt!important}.pre-attendance-document-title{margin:2mm 0 1.5mm!important;padding:1mm 2mm!important;border:1px solid #cbd5df!important;border-radius:1.5mm!important;background:#f4f7fa!important;color:#42536a!important;font-size:7.5pt!important;font-weight:900!important;text-align:center!important;letter-spacing:.12mm!important}.pre-attendance-badge{display:grid!important;place-items:center!important;padding:2mm!important;border:1px solid #d6a800!important;border-radius:2mm!important;background:#fff1b8!important;color:#5c4700!important;font-size:8pt!important;font-weight:900!important;line-height:1.25!important;text-align:center!important;overflow-wrap:anywhere!important}.pre-attendance-badge span{display:block!important}.pre-attendance-badge small{display:block!important;margin-top:1.2mm!important;font-size:9.5pt!important;font-weight:900!important}.pre-attendance-badge.revisao{background:#f3e8ff!important;color:#6435a8!important;border-color:#9b5de5!important}.pre-attendance-badge.retorno,.pre-attendance-badge.garantia{background:#fff0e5!important;color:#9a3f09!important;border-color:#f97316!important}.pre-attendance-badge.orcamento{background:#fff8cf!important;color:#795d00!important;border-color:#d6a000!important}.pre-attendance-badge.gabaritagem{background:#fce7f3!important;color:#a01457!important;border-color:#db2777!important}.pre-attendance-badge.alinhamento{background:#e6f8fb!important;color:#116276!important;border-color:#0891b2!important}.pre-attendance-badge.servico{background:#e6f7ec!important;color:#176e3a!important;border-color:#159447!important}.pre-attendance-badge.pecas,.pre-attendance-badge.servicos{background:#e8f0ff!important;color:#1e4f9e!important;border-color:#2563eb!important}
          .pre-attendance-badge .pre-attendance-badge-date{margin-top:1.1mm!important;font-size:6.5pt!important;letter-spacing:.03mm!important}.pre-attendance-badge small:not(.pre-attendance-badge-date){margin-top:.55mm!important}.pre-attendance-badge em{display:block!important;margin-top:.9mm!important;padding-top:.7mm!important;border-top:.3mm solid currentColor!important;font-size:6.8pt!important;font-style:normal!important;letter-spacing:.03mm!important}
          .pre-attendance-print-sheet h2{margin:3mm 0 2mm!important;padding:1.8mm 3mm!important;border-left:2mm solid #e31b23!important;background:#f4f7fa!important;font-size:10pt!important}.pre-attendance-data{display:grid!important;grid-template-columns:repeat(3,1fr)!important;gap:2mm!important}.pre-attendance-data>div{min-height:12mm!important;padding:2mm 3mm!important;border:1px solid #b9c9d9!important;border-radius:1.5mm!important;background:#fff!important}.pre-attendance-data small{display:block!important;margin-bottom:1.1mm!important;color:#526274!important;font-size:6.5pt!important;font-weight:900!important;text-transform:uppercase!important}.pre-attendance-data b{display:block!important;font-size:9.5pt!important;overflow-wrap:anywhere!important}.pre-attendance-data .pre-plate{background:#f6f8fa!important;color:#162335!important}.pre-attendance-data .pre-plate.pre-plate-empty{background:#fff!important}.pre-attendance-data .pre-plate small{color:#526274!important}.pre-fill-space{height:4mm!important;border-bottom:1px solid #526274!important}
          .pre-attendance-last-service{margin:0!important;padding:2.3mm 3mm!important;border:1px solid #c7b4e8!important;border-radius:1.5mm!important;background:#faf7ff!important;color:#3b2761!important;font-size:8pt!important;line-height:1.35!important}.pre-attendance-last-service b{display:block!important;margin-bottom:1mm!important;color:#6435a8!important;font-size:8.5pt!important}.pre-attendance-last-service small{display:block!important;margin-bottom:1.4mm!important;color:#675982!important;font-size:7pt!important}.pre-attendance-last-service.retorno{border-color:#f3b17c!important;background:#fff7f0!important;color:#74320d!important}.pre-attendance-last-service.retorno b{color:#b9500e!important}.pre-attendance-last-service.retorno small{color:#9a5a2d!important}.pre-attendance-last-service ul{margin:0!important;padding-left:4.5mm!important;columns:2!important;column-gap:7mm!important}.pre-attendance-last-service li{margin:0 0 .8mm!important;break-inside:avoid!important}.pre-attendance-approved-budget{margin:0!important;padding:2.3mm 3mm!important;border:1px solid #9acdad!important;border-radius:1.5mm!important;background:#f3fbf5!important;color:#185f35!important;font-size:8pt!important;line-height:1.35!important}.pre-attendance-approved-budget b{display:block!important;margin-bottom:1mm!important;color:#176b3a!important;font-size:8.5pt!important}.pre-attendance-approved-budget small{display:block!important;margin-bottom:1.4mm!important;color:#3f7754!important;font-size:7pt!important}.pre-attendance-approved-budget ul{margin:0!important;padding-left:4.5mm!important;columns:2!important;column-gap:7mm!important}.pre-attendance-approved-budget li{margin:0 0 .8mm!important;break-inside:avoid!important}.pre-attendance-approved-budget ul.with-values{columns:1!important;padding-left:0!important}.pre-attendance-approved-budget ul.with-values li{display:grid!important;grid-template-columns:1fr auto!important;gap:3mm!important;padding:0 0 .8mm 4.5mm!important;border-bottom:.25mm solid #c7e2cf!important}.pre-attendance-approved-budget li em{font-style:normal!important;font-weight:900!important;white-space:nowrap!important}.pre-attendance-approved-budget .approved-budget-total{display:flex!important;justify-content:space-between!important;gap:3mm!important;margin-top:1.5mm!important;padding-top:1.2mm!important;border-top:.5mm solid #6eae81!important;color:#14552e!important;font-size:8.5pt!important;font-weight:900!important}
          .pre-attendance-note{min-height:31mm!important;padding:2.5mm 3mm!important;border:1px solid #b9c9d9!important;border-radius:1.5mm!important;background:repeating-linear-gradient(to bottom,#fff 0,#fff 6mm,#d8e1ea 6.15mm,#fff 6.35mm)!important;font-size:8.5pt!important;line-height:6mm!important;white-space:pre-wrap!important}.pre-attendance-note strong{display:block!important;line-height:normal!important;background:#fff!important;width:max-content!important;padding-right:2mm!important}.pre-attendance-maintenance{border:1px solid #b9c9d9!important;border-radius:1.5mm!important;overflow:hidden!important}.pre-attendance-maintenance-head,.pre-attendance-maintenance-row{display:grid!important;grid-template-columns:28mm 25mm 1fr!important}.pre-attendance-maintenance-head{background:#edf3f8!important;color:#42536a!important;font-size:7pt!important;font-weight:900!important;text-transform:uppercase!important}.pre-attendance-maintenance-head span{padding:1.7mm 2.5mm!important;border-right:.25mm solid #b9c9d9!important}.pre-attendance-maintenance-head span:last-child{border-right:0!important}.pre-attendance-maintenance-row{min-height:7mm!important;border-top:.25mm solid #b9c9d9!important}.pre-attendance-maintenance-row span{border-right:.25mm solid #b9c9d9!important}.pre-attendance-maintenance-row span:last-child{border-right:0!important}.pre-attendance-sign{display:grid!important;grid-template-columns:1fr 1fr!important;gap:12mm!important;margin-top:11mm!important}.pre-attendance-sign span{padding-top:5mm!important;border-top:1px solid #526274!important;text-align:center!important;font-size:7.5pt!important}.pre-attendance-footer{position:absolute!important;right:10mm!important;bottom:5mm!important;left:10mm!important;border-top:1px solid #d5dde6!important;padding-top:1.5mm!important;color:#607085!important;font-size:6pt!important;text-align:center!important}
          /* Fluxo normal de impressão: a lista cresce apenas pelo conteúdo.
             Se não couber em A4, a próxima folha continua sem cortar itens. */
          body.print-pre-attendance .pre-attendance-head{height:auto!important;min-height:25mm!important;break-inside:avoid-page!important}
          body.print-pre-attendance .pre-attendance-document-title,body.print-pre-attendance .pre-attendance-print-sheet h2{break-after:avoid-page!important;page-break-after:avoid!important}
          body.print-pre-attendance .pre-attendance-data{break-inside:avoid-page!important}
          body.print-pre-attendance .pre-attendance-data>div{box-sizing:border-box!important}
          body.print-pre-attendance .pre-attendance-approved-budget{height:auto!important;min-height:0!important;max-height:none!important;overflow:visible!important;break-inside:auto!important;display:block!important}
          body.print-pre-attendance .pre-attendance-approved-budget>b,body.print-pre-attendance .pre-attendance-approved-budget>small{break-after:avoid-page!important}
          body.print-pre-attendance .pre-attendance-budget-list{display:table!important;border-collapse:collapse!important;table-layout:fixed!important;width:100%!important;height:auto!important;min-height:0!important;margin:0!important;padding:0!important;background:transparent!important;font-size:8pt!important;line-height:1.25!important;break-inside:auto!important}
          body.print-pre-attendance .pre-attendance-budget-list thead{display:table-header-group!important}
          body.print-pre-attendance .pre-attendance-budget-list tbody{display:table-row-group!important}
          body.print-pre-attendance .pre-attendance-budget-list tr{display:table-row!important;break-inside:avoid-page!important;page-break-inside:avoid!important;height:auto!important}
          body.print-pre-attendance .pre-attendance-budget-list th,body.print-pre-attendance .pre-attendance-budget-list td{display:table-cell!important;padding:1mm 1.2mm!important;border:0!important;border-bottom:.25mm solid #c7e2cf!important;vertical-align:top!important;text-align:left!important;overflow-wrap:anywhere!important;white-space:normal!important;color:#185f35!important}
          body.print-pre-attendance .pre-attendance-budget-list th{font-size:7pt!important;background:#e5f4e8!important;font-weight:900!important}
          body.print-pre-attendance .pre-attendance-budget-list .pre-attendance-budget-value-col{width:32mm!important}
          body.print-pre-attendance .pre-attendance-budget-list.with-values th:last-child,body.print-pre-attendance .pre-attendance-budget-list .pre-attendance-budget-value{text-align:right!important;white-space:nowrap!important;font-weight:900!important}
          body.print-pre-attendance .approved-budget-total{break-inside:avoid-page!important;page-break-inside:avoid!important;break-before:avoid-page!important}
          body.print-pre-attendance .pre-attendance-note{height:auto!important;max-height:none!important;overflow:visible!important;overflow-wrap:anywhere!important}
          body.print-pre-attendance .compact-pre-attendance .pre-attendance-last-service ul{columns:auto!important;column-count:1!important}
          body.print-pre-attendance .pre-attendance-maintenance,body.print-pre-attendance .pre-attendance-sign{break-inside:avoid-page!important;page-break-inside:avoid!important}
          body.print-pre-attendance .pre-attendance-maintenance-row{break-inside:avoid-page!important}
          body.print-pre-attendance .pre-attendance-footer{position:static!important;inset:auto!important;margin-top:4mm!important;break-inside:avoid-page!important;height:auto!important}
          body.print-pre-attendance .compact-pre-attendance .pre-attendance-head{min-height:21mm!important;padding-bottom:2mm!important}
          body.print-pre-attendance .compact-pre-attendance .pre-attendance-head img{height:19mm!important}
          body.print-pre-attendance .compact-pre-attendance .pre-attendance-title{padding:2mm 3mm!important}
          body.print-pre-attendance .compact-pre-attendance h2{margin:2mm 0 1.3mm!important;padding:1.3mm 2.5mm!important}
          body.print-pre-attendance .compact-pre-attendance .pre-attendance-data{gap:1.2mm!important}
          body.print-pre-attendance .compact-pre-attendance .pre-attendance-data>div{min-height:10mm!important;padding:1.3mm 2.5mm!important}
          body.print-pre-attendance .compact-pre-attendance .pre-attendance-data b{font-size:9pt!important}
          body.print-pre-attendance .compact-pre-attendance .pre-attendance-note{min-height:20mm!important;line-height:4.5mm!important;padding:1.5mm 2.5mm!important;background:repeating-linear-gradient(to bottom,#fff 0,#fff 4.4mm,#d8e1ea 4.5mm,#fff 4.65mm)!important}
          body.print-pre-attendance .compact-pre-attendance .pre-attendance-budget-list td,body.print-pre-attendance .compact-pre-attendance .pre-attendance-budget-list th{padding:.7mm 1.1mm!important}
          body.print-pre-attendance .compact-pre-attendance .pre-attendance-maintenance-row{min-height:5.5mm!important}
          body.print-pre-attendance .compact-pre-attendance .pre-attendance-sign{margin-top:7mm!important}
          body.print-pre-attendance .compact-pre-attendance .pre-attendance-sign span{padding-top:3mm!important}
          body.print-pre-attendance .approved-pre-attendance .pre-attendance-data{grid-template-columns:repeat(6,minmax(0,1fr))!important}
          body.print-pre-attendance .approved-pre-attendance .pre-attendance-data>div{grid-column:span 2!important}
          body.print-pre-attendance .approved-pre-attendance .pre-attendance-data>div:nth-child(n+4){grid-column:span 3!important}
          body.print-pre-attendance .approved-pre-attendance .pre-attendance-customer-report{min-height:0!important;line-height:4.2mm!important;padding:1.5mm 2.5mm!important}
          body.print-pre-attendance .pre-attendance-budget-list.two-columns .pre-attendance-budget-value-col{width:24mm!important}
          body.print-pre-attendance .pre-attendance-budget-list.two-columns .budget-second-group{border-left:.4mm solid #a6cdb2!important}
          body.print-pre-attendance .pre-attendance-budget-list.two-columns td,body.print-pre-attendance .pre-attendance-budget-list.two-columns th{padding:.65mm 1.1mm!important}
          body.print-pre-attendance .pre-attendance-budget-list th.pre-attendance-budget-value{text-align:right!important}
          body.print-pre-attendance .pre-attendance-maintenance{break-inside:auto!important;page-break-inside:auto!important;overflow:visible!important}
          body.print-pre-attendance .pre-attendance-maintenance-head{break-after:avoid-page!important}
          body.print-pre-attendance .pre-attendance-maintenance-row.filled>span{padding:1mm 2mm!important;font-size:8pt!important;line-height:1.25!important;white-space:pre-wrap!important;overflow-wrap:anywhere!important;min-width:0!important}
          body.print-pre-attendance .pre-attendance-arrival-note,
          body.print-pre-attendance .compact-pre-attendance.approved-pre-attendance .pre-attendance-arrival-note{min-height:8mm!important;height:auto!important;padding:1mm 2.5mm!important;line-height:normal!important;background:#fff!important}
          body.print-pre-attendance .pre-attendance-arrival-note strong{margin:0!important;font-size:8pt!important;line-height:1.2!important;width:auto!important;padding:0!important}
          body.print-pre-attendance .compact-pre-attendance.approved-pre-attendance .pre-attendance-footer{margin-top:2mm!important;padding-top:1mm!important}
        }
      `}</style>
      <header className="pre-attendance-head">
        <img src="/logo-monocenter.jpg" alt="Monocenter" />
        <div className="pre-attendance-title">
          <h1>MONOCENTER ALINHAMENTO TÉCNICO</h1>
          <p>Av. Itavuvu, 5341 · Jd. Santa Cecília · Sorocaba/SP · WhatsApp (15) 99657-4741</p>
        </div>
        <strong className={`pre-attendance-badge ${serviceBanner.tone}`}><span>{serviceBanner.label}</span><small className="pre-attendance-badge-date">{scheduledDate}</small><small>{appointment.time || "Horário a confirmar"}</small>{appointment.leaveVehicle && <em>DEIXAR VEÍCULO</em>}</strong>
      </header>
      <div className="pre-attendance-document-title">FICHA DE PRÉ-ATENDIMENTO</div>
      <h2>Dados do agendamento</h2>
      <div className="pre-attendance-data">
        <div><small>Cliente</small><b>{appointment.client || "Não informado"}</b></div>
        <div><small>Veículo / modelo</small><b>{appointment.vehicle || "Não informado"}</b></div>
        <div className={`pre-plate${appointment.plate ? "" : " pre-plate-empty"}`}><small>Placa</small><b className={appointment.plate ? "" : "pre-fill-space"}>{appointment.plate || ""}</b></div>
        {!isApprovedPreAttendance && <div><small>Data e horário</small><b>{scheduledDate} · {appointment.time || "Horário não informado"}</b></div>}
        <div><small>WhatsApp</small><b>{appointment.phone || "Não informado"}</b></div>
        <div><small>Quilometragem</small><b className="pre-fill-space"></b></div>
        {!isApprovedPreAttendance && <>
          <div><small>Tipo de atendimento</small><b>{plannedService}</b></div>
          <div><small>Agendado por</small><b>{appointment.scheduledBy || "Não informado"}</b></div>
          <div><small>Responsável no recebimento</small><b className="pre-fill-space"></b></div>
        </>}
      </div>
      <h2>Relato informado pelo cliente</h2>
      <div className="pre-attendance-note pre-attendance-customer-report">{preAttendanceCustomerReport}</div>
      {showApprovedBudgetOnPreAttendance && (
        <>
          <h2>Itens já aprovados para este atendimento</h2>
          <div className="pre-attendance-approved-budget">
            <b>ORÇAMENTO APROVADO — CONFERIR NA ENTRADA DO VEÍCULO</b>
            <small>{showBudgetValues ? "Itens e valores aprovados pelo cliente." : "Itens combinados com o cliente. Valores não são exibidos nesta ficha."}</small>
            <table className={`pre-attendance-budget-list${showBudgetValues ? " with-values" : ""}${budgetColumns === 2 ? " two-columns" : ""}`}>
              <colgroup>{Array.from({ length: budgetColumns }, (_, column) => <Fragment key={column}><col/>{showBudgetValues && <col className="pre-attendance-budget-value-col"/>}</Fragment>)}</colgroup>
              <thead><tr>{Array.from({ length: budgetColumns }, (_, column) => <Fragment key={column}><th scope="col" className={column ? "budget-second-group" : ""}>Item / quantidade</th>{showBudgetValues && <th scope="col" className="pre-attendance-budget-value">Valor</th>}</Fragment>)}</tr></thead>
              <tbody>{budgetPrintRows.map((row, index) => (
                <tr key={index}>{row.map((item, column) => <Fragment key={column}>
                  <td className={column ? "budget-second-group" : ""}>{item?.description || ""}</td>
                  {showBudgetValues && <td className="pre-attendance-budget-value">{item ? brl(item.value) : ""}</td>}
                </Fragment>)}</tr>
              ))}</tbody>
            </table>
            {showBudgetValues && <div className="approved-budget-total"><span>Total aprovado</span><span>{brl(approvedBudgetTotal)}</span></div>}
          </div>
        </>
      )}
      {(appointment.type === "revisao" || appointment.type === "retorno") && (
        <>
          <h2>Último serviço executado</h2>
          <div className={`pre-attendance-last-service ${appointment.type === "retorno" ? "retorno" : "revisao"}`}>
            <b>{appointment.type === "retorno" ? "RETORNO — itens do atendimento anterior" : "REVISÃO 30 DIAS — itens do atendimento anterior"}</b>
            {lastCompletedService ? (
              <small>
                Atendimento de {new Date(`${lastCompletedService.date}T12:00:00`).toLocaleDateString("pt-BR")} · {lastCompletedService.vehicle || "Veículo não informado"}
              </small>
            ) : null}
            {lastServiceDescriptions.length ? (
              <ul>{lastServiceDescriptions.map((description, index) => <li key={`${description}-${index}`}>{description}</li>)}</ul>
            ) : (
              <span>Nenhuma descrição de serviço foi localizada no atendimento anterior.</span>
            )}
          </div>
        </>
      )}
      <h2>Anotações na chegada do veículo</h2>
      <div className="pre-attendance-note pre-attendance-arrival-note"><strong>Observações, sintomas relatados, quilometragem e orientações:</strong></div>
      <h2>Manutenções anteriores</h2>
      <div className="pre-attendance-maintenance">
        <div className="pre-attendance-maintenance-head"><span>Data</span><span>KM</span><span>Peças / serviços trocados</span></div>
        {maintenancePrintRows.map((row, index) => <div className={`pre-attendance-maintenance-row${row.date || row.km || row.services ? " filled" : ""}`} key={index}><span>{row.date ? (/^\d{4}-\d{2}-\d{2}$/.test(row.date) ? row.date.split("-").reverse().join("/") : row.date) : ""}</span><span>{row.km}</span><span>{row.services}</span></div>)}
      </div>
      <div className="pre-attendance-sign"><span>Recebido por</span><span>Cliente / responsável pelo veículo</span></div>
      <footer className="pre-attendance-footer">Ficha de apoio para recepção e pré-atendimento · Não substitui orçamento ou ordem de serviço.</footer>
    </section>
  );
}
function PrintDocuments({
  parts,
  selectedServices,
  serviceQty,
  servicePrices,
  serviceCourtesy,
  manualServices,
  patioNotes,
  checks,
  status,
  evaluationNotes,
  footerSize,
  pieces,
  serviceTotal,
  total,
  roundStep,
}: any) {
  const a = DISPLAY_APPT,
    budgetApproved =
      a.status === "servico" || a.budget?.processStatus === "Finalizado",
    appointmentDate = a.date
      ? new Date(`${a.date}T12:00:00`).toLocaleDateString("pt-BR")
      : "Não informada",
    deliveryDate = (() => {
      // A data de entrega já é informada nas orientações do pátio, por exemplo:
      // "Entrega de 3 a 4 dias (entrega 02/12/2026)". Na folha do pátio ela
      // precisa ficar destacada, e não perdida no meio da observação.
      const matches = Array.from(
        String(patioNotes ?? "").matchAll(
          /(?:data\s+(?:prevista\s+)?de\s+)?entrega[^0-9]{0,80}?(\d{1,2}[/.\-]\d{1,2}[/.\-]\d{2,4})/gi,
        ),
      );
      return matches.length ? matches[matches.length - 1][1] : "";
    })(),
    patioServiceForecast = a.serviceTimeDate
      ? `Data prevista de conclusão: ${fmt(a.serviceTimeDate)}`
      : String(a.serviceTimeDuration ?? "").trim()
        ? `Tempo previsto do serviço: ${String(a.serviceTimeDuration).trim()}`
        : deliveryDate
          ? `Data prevista de entrega: ${deliveryDate}`
          : "",
    state = (i: number) =>
      status[i + 1] === "g"
        ? "Bom estado"
        : status[i + 1] === "y"
          ? "Atenção"
          : status[i + 1] === "r"
            ? "Troca urgente"
            : "Não avaliado";
  const savedEvaluationNotes = a.evaluation?.notes ?? evaluationNotes ?? {};
  const evaluationObservationsForPrint = Object.entries(savedEvaluationNotes)
    .map(([itemIndex, note]) => {
      const text = String(note ?? "").trim();
      if (!text) return "";
      const itemName = ITEMS[Number(itemIndex) - 1] ?? `Item ${itemIndex}`;
      return `${itemName}: ${text}`;
    })
    .filter(Boolean);
  return (
    <div className="print-documents">
      <style>{`
        @media print{
          /* A escolha de cor é aplicada apenas às folhas de orçamento/pátio. */
          body.print-orcamento .print-documents .budget-head>div,
          body.print-orcamento .print-documents .budget-head>strong,
          body.print-proposta .print-documents .budget-head>div,
          body.print-proposta .print-documents .budget-head>strong,
          body.no-values .print-documents .budget-head>div,
          body.no-values .print-documents .budget-head>strong{background:#edf3f8!important;color:#203448!important;border-color:#b8c9d9!important}
          body.print-orcamento .print-documents .budget-head>strong,
          body.print-proposta .print-documents .budget-head>strong,
          body.no-values .print-documents .budget-head>strong{background:#f9dfe2!important;color:#7e2029!important}
          body.print-orcamento .print-documents .budget-head>div *,
          body.print-orcamento .print-documents .budget-head>strong *,
          body.print-proposta .print-documents .budget-head>div *,
          body.print-proposta .print-documents .budget-head>strong *,
          body.no-values .print-documents .budget-head>div *,
          body.no-values .print-documents .budget-head>strong *{background:transparent!important;color:inherit!important}
          body.print-palette-pastel .print-documents .budget-a4 .a4-head,
          body.print-palette-pastel .print-documents .proposal-a4 .a4-head{background:#edf3f8!important;border-color:#b8c9d9!important;color:#203448!important}
          body.print-palette-pastel .print-documents .budget-a4 .a4-head *,
          body.print-palette-pastel .print-documents .proposal-a4 .a4-head *{color:#203448!important}
          body.print-palette-pastel .print-documents .budget-head>div{background:#edf3f8!important}
          body.print-palette-pastel .print-documents .budget-head>strong{background:#f9dfe2!important;color:#7e2029!important}
          body.print-palette-pastel .print-documents .budget-a4 h3,
          body.print-palette-pastel .print-documents .proposal-a4 h3{background:#fbe6e7!important;color:#8b2730!important;border-color:#e7bdc2!important}
          body.print-palette-pastel .print-documents .budget-a4 .a4-client,
          body.print-palette-pastel .print-documents .proposal-a4 .a4-client{background:#f6f8fa!important}
          body.print-palette-pastel .print-documents .budget-a4 .a4-line,
          body.print-palette-pastel .print-documents .proposal-a4 .a4-line{background:#fbfcfd!important;border-color:#d3dce5!important}
          body.print-palette-pastel .print-documents .budget-a4 .print-summary,
          body.print-palette-pastel .print-documents .proposal-a4 .print-summary{background:#f2f5f8!important}
          body.print-palette-pastel .print-documents .budget-a4 .print-summary strong,
          body.print-palette-pastel .print-documents .proposal-a4 .print-summary strong{background:#f9dfe2!important;color:#7e2029!important}
          body.print-palette-pastel .print-documents .budget-a4 .print-notes,
          body.print-palette-pastel .print-documents .proposal-a4 .print-notes{background:#fffdf4!important;border-color:#e8dcc3!important}
          body.print-palette-pastel .print-documents .print-approval-banner{background:#e6f3e9!important;color:#276443!important;border-color:#b7d8c0!important}

          body.print-palette-gray .print-documents .budget-a4 .a4-head,
          body.print-palette-gray .print-documents .proposal-a4 .a4-head,
          body.print-palette-gray .print-documents .budget-a4 h3,
          body.print-palette-gray .print-documents .proposal-a4 h3{background:#edf0f2!important;color:#27313a!important;border-color:#c7cdd2!important}
          body.print-palette-gray .print-documents .budget-a4 .a4-line,
          body.print-palette-gray .print-documents .proposal-a4 .a4-line,
          body.print-palette-gray .print-documents .budget-a4 .a4-client,
          body.print-palette-gray .print-documents .proposal-a4 .a4-client,
          body.print-palette-gray .print-documents .budget-a4 .print-summary,
          body.print-palette-gray .print-documents .proposal-a4 .print-summary,
          body.print-palette-gray .print-documents .budget-a4 .print-notes,
          body.print-palette-gray .print-documents .proposal-a4 .print-notes{background:#fafafa!important;border-color:#d4d7da!important;color:#27313a!important}
          body.print-palette-gray .print-documents .budget-a4 .print-summary strong,
          body.print-palette-gray .print-documents .proposal-a4 .print-summary strong{background:#e6e9ec!important;color:#1f2933!important}

          body.print-palette-mono .print-documents .budget-a4 *,
          body.print-palette-mono .print-documents .proposal-a4 *{background:#fff!important;color:#111!important;border-color:#777!important;box-shadow:none!important}
          body.print-palette-mono .print-documents .budget-a4 .a4-head img,
          body.print-palette-mono .print-documents .proposal-a4 .a4-head img{filter:grayscale(1)!important}
          body.print-palette-mono .print-documents .budget-a4 h3,
          body.print-palette-mono .print-documents .proposal-a4 h3{border-left:3px solid #111!important}

          .print-documents .proposal-a4 .print-delivery-date{display:flex!important;align-items:center!important;justify-content:space-between!important;gap:8mm!important;margin:3mm 0!important;padding:2.2mm 3mm!important;border:1px solid #d39b00!important;border-radius:1.5mm!important;background:#fff7d7!important;color:#5f4700!important}.print-documents .proposal-a4 .print-delivery-date b{font-size:7.5pt!important;font-weight:900!important;text-transform:uppercase!important}.print-documents .proposal-a4 .print-delivery-date strong{font-size:12pt!important;font-weight:900!important}
          body.print-palette-gray .print-documents .proposal-a4 .print-delivery-date{background:#f3f4f5!important;border-color:#aeb6be!important;color:#27313a!important}
          body.print-palette-mono .print-documents .proposal-a4 .print-delivery-date{background:#fff!important;border-color:#111!important;color:#111!important}
          .print-documents .proposal-a4 .print-client-details{grid-template-columns:1.2fr .78fr 1fr 1.05fr!important}
          .print-documents .proposal-a4 .approval-head-badge.has-delivery{display:flex!important;flex-direction:column!important;justify-content:center!important;gap:1.4mm!important;padding:2mm!important;min-height:20mm!important;box-sizing:border-box!important}.print-documents .proposal-a4 .approval-head-badge.has-delivery>span{font-size:8pt!important;font-weight:900!important}.print-documents .proposal-a4 .approval-head-delivery{display:flex!important;flex-direction:column!important;gap:.6mm!important;padding-top:1.4mm!important;border-top:1.2pt solid currentColor!important;text-align:center!important;line-height:1.15!important}.print-documents .proposal-a4 .approval-head-delivery i{font-style:normal!important;font-size:5.7pt!important;font-weight:900!important}.print-documents .proposal-a4 .approval-head-delivery .approval-head-entry-label{margin-top:1mm!important;padding-top:1mm!important;border-top:.7pt solid currentColor!important}.print-documents .proposal-a4 .approval-head-delivery b,.print-documents .proposal-a4 .approval-head-delivery em{font-size:7.2pt!important;font-weight:900!important;font-style:normal!important;overflow-wrap:anywhere!important}
        }
      `}</style>
      <style>{`@media print{body.print-orcamento .print-documents .budget-head>strong.approval-head-badge,body.print-proposta .print-documents .budget-head>strong.approval-head-badge,body.no-values .print-documents .budget-head>strong.approval-head-badge,body.print-palette-pastel .print-documents .budget-head>strong.approval-head-badge{background:#e2f4e8!important;color:#176b3a!important;border-color:#82c99a!important}}`}</style>
      <section className="a4 evaluation-a4">
        <PrintHead title="RELATÓRIO DE AVALIAÇÃO VEICULAR" />
        <div className="a4-client">
          <span>
            <b>Cliente</b>
            {a.client}
          </span>
          <span>
            <b>Veículo</b>
            {a.vehicle || "Não informado"}
          </span>
          <span className="plate-card">
            <b>Placa</b>
            {a.plate || "Não informada"}
          </span>
          <span>
            <b>Km</b>
            {a.km || "Não informado"}
          </span>
          <span>
            <b>Data do atendimento</b>
            {appointmentDate}
          </span>
          <span>
            <b>Avaliador</b>
            {a.tech || "Saulo"}
          </span>
        </div>
        <div className="print-legend">
          <span className="good">
            ● <b>Verde:</b> bom estado, sem necessidade de intervenção.
          </span>
          <span className="warning">
            ● <b>Amarelo:</b> alerta, requer atenção ou monitoramento.
          </span>
          <span className="urgent">
            ● <b>Vermelho:</b> troca urgente, com risco de falha ou
            comprometimento da segurança.
          </span>
        </div>
        <table>
          <thead>
            <tr>
              <th>Nº</th>
              <th>Item avaliado</th>
              <th>Resultado</th>
              <th>Observação técnica</th>
            </tr>
          </thead>
          <tbody>
            {ITEMS.map((x, i) => (
              <tr
                className={
                  status[i + 1] === "g"
                    ? "good"
                    : status[i + 1] === "y"
                      ? "warning"
                      : status[i + 1] === "r"
                        ? "urgent"
                        : ""
                }
                key={x}
              >
                <td>{i + 1}</td>
                <td>
                  <b>{x}</b>
                </td>
                <td>{state(i)}</td>
                <td>
                  {evaluationNotes[i + 1] ||
                    (status[i + 1] === "r"
                      ? "Recomendada substituição"
                      : status[i + 1] === "y"
                        ? "Acompanhar desgaste"
                        : "")}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="a4 budget-a4">
        <BudgetHead title="ORÇAMENTO" />
        <div className="a4-client">
          <span>
            <b>Cliente</b>
            {a.client}
          </span>
          <span>
            <b>Veículo</b>
            {a.vehicle || "Não informado"}
          </span>
          <span className="plate-card">
            <b>Placa</b>
            {a.plate || "Não informada"}
          </span>
          <span>
            <b>Data do atendimento</b>
            {appointmentDate}
          </span>
          <span>
            <b>Km</b>
            {a.km || "Não informado"}
          </span>
        </div>
        {budgetApproved && (
          <div className="print-approval-banner">✓ ORÇAMENTO APROVADO</div>
        )}
        <h3>Peças</h3>
        {parts.map((p: any, i: number) => (
          <div className="a4-line" key={i}>
            <b>{p.qty}x</b>
            <span>
              {p.item} - {p.brand}
              {budgetApproved && (
                <small className="print-approved">✓ APROVADO</small>
              )}
            </span>
            <em>{brl(p.qty * saleOf(p, roundStep))}</em>
          </div>
        ))}
        <h3>Serviços</h3>
        {selectedServices.map((i: number) => (
          <div className="a4-line" key={i}>
            <b>{serviceQty[i] ?? 0}x</b>
            <span>
              {SERVICES[i][0]}
              {budgetApproved && (
                <small className="print-approved">✓ APROVADO</small>
              )}
            </span>
            <em>
              {serviceIsComplimentary(i, serviceCourtesy)
                ? <>Cortesia · {brl(0)}</>
                : brl(servicePrice(i, servicePrices, serviceCourtesy) * (serviceQty[i] ?? 0))}
            </em>
          </div>
        ))}
        {manualServices
          .filter((service: any) => service.name)
          .map((service: any, i: number) => (
            <div className="a4-line" key={`manual-budget-${i}`}>
              <b>{service.qty || 0}x</b>
              <span>
                {service.name}
                {budgetApproved && (
                  <small className="print-approved">✓ APROVADO</small>
                )}
              </span>
              <em>{brl((service.qty || 0) * (service.value || 0))}</em>
            </div>
          ))}
        <div className="print-summary">
          <span>
            Peças <b>{brl(pieces)}</b>
          </span>
          <span>
            Serviços <b>{brl(serviceTotal)}</b>
          </span>
          <strong>
            Total geral <b>{brl(total)}</b>
          </strong>
        </div>
        <div className="print-notes print-customer-note">
          <b>Relato do cliente</b>
          <p>{a.note?.trim() || "Não informado."}</p>
        </div>
        <div className="print-notes" style={{ fontSize: footerSize }}>
          <b>Observações para o pátio</b>
          <p>
            {patioNotes?.trim() ||
              "Conferir todas as peças e quantidades antes de iniciar. Registrar qualquer divergência."}
          </p>
          {evaluationObservationsForPrint.length > 0 && <><b>Observações registradas na avaliação</b><p>{evaluationObservationsForPrint.join("\n")}</p></>}
        </div>
      </section>
      <section className="a4 proposal-a4">
        <BudgetHead
          title={budgetApproved ? "ORDEM DE SERVIÇO APROVADA" : "PROPOSTA DE ORÇAMENTO"}
          approvalBadge={budgetApproved}
          deliveryForecast={
            a.serviceTimeDate
              ? fmt(a.serviceTimeDate)
              : String(a.serviceTimeDuration ?? "").trim() || deliveryDate
          }
          deliveryNote={a.deliveryNote || ""}
          vehicleEntryDate={
            a.vehicleEnteredAt
              ? new Date(a.vehicleEnteredAt).toLocaleDateString("pt-BR")
              : a.inProgress && a.date
                ? fmt(a.date)
                : ""
          }
          vehicleEntryPending={a.status === "servico" && !a.inProgress}
        />
        <div className="a4-client print-client-details">
          <span>
            <b>Cliente</b>
            {a.client}
          </span>
          <span>
            <b>Veículo</b>
            {a.vehicle || "Não informado"}
          </span>
          <span className="plate-card">
            <b>Placa</b>
            {a.plate || "Não informada"}
          </span>
          <span>
            <b>Data do atendimento</b>
            {appointmentDate}
          </span>
        </div>
        {budgetApproved && (
          <div className="print-approval-banner">✓ ORÇAMENTO APROVADO</div>
        )}
        <h3>Peças e materiais</h3>
        {parts.map((p: any, i: number) => (
          <div className="a4-line no-price" key={i}>
            <b>{p.qty}x</b>
            <span>
              {p.item} - {p.brand}
              {budgetApproved && (
                <small className="print-approved">✓ APROVADO</small>
              )}
            </span>
          </div>
        ))}
        <h3>Serviços</h3>
        {selectedServices.map((i: number) => (
          <div className="a4-line no-price" key={i}>
            <b>{serviceQty[i] ?? 0}x</b>
            <span>
              {SERVICES[i][0]}
              {serviceIsComplimentary(i, serviceCourtesy) && (
                <small className="print-approved">CORTESIA · R$ 0,00</small>
              )}
              {budgetApproved && (
                <small className="print-approved">✓ APROVADO</small>
              )}
            </span>
          </div>
        ))}
        {manualServices
          .filter((service: any) => service.name)
          .map((service: any, i: number) => (
            <div className="a4-line no-price" key={`manual-proposal-${i}`}>
              <b>{service.qty || 0}x</b>
              <span>
                {service.name}
                {budgetApproved && (
                  <small className="print-approved">✓ APROVADO</small>
                )}
              </span>
            </div>
          ))}
        <div
          className="print-notes print-work-notes"
          style={{ fontSize: footerSize }}
        >
          <b>Relato do cliente</b>
          <p>{a.note?.trim() || "Não informado."}</p>
          <b>Observações para o pátio</b>
          <p>{patioNotes?.trim() || "Sem observações adicionais."}</p>
          {evaluationObservationsForPrint.length > 0 && <><b>Observações registradas na avaliação</b><p>{evaluationObservationsForPrint.join("\n")}</p></>}
        </div>
        <div className="print-footer" style={{ fontSize: footerSize }}>
          Documento destinado à execução dos serviços. Valores não exibidos.
        </div>
      </section>
      <section className="a4 torque-a4">
        <PrintHead title="CONFERÊNCIA FINAL DE SEGURANÇA" />
        <div className="a4-client">
          <span>
            <b>Veículo</b>
            {a.vehicle || "Não informado"}
          </span>
          <span className="plate-card">
            <b>Placa</b>
            {a.plate || "Não informada"}
          </span>
          <span>
            <b>Técnico</b>
            {a.tech || "Saulo"}
          </span>
          <span>
            <b>Status</b>Finalizado
          </span>
        </div>
        <div className="torque-report-grid">
          {[
            ["Suspensão dianteira", FRONT],
            ["Suspensão traseira", REAR],
            ["Conferência de segurança", SAFE],
            ["Torques de segurança", TQ],
          ].map(([title, list]: any) => (
            <section key={title}>
              <h3>{title}</h3>
              {list.map((x: string) => (
                <div className="torque-report-line" key={x}>
                  <span>{x}</span>
                  <b
                    className={
                      checks[x + "-ok"] ? "ok" : checks[x + "-na"] ? "na" : ""
                    }
                  >
                    {checks[x + "-ok"]
                      ? "✓ Conferido"
                      : checks[x + "-na"]
                        ? "Não se aplica"
                        : "□ Pendente"}
                  </b>
                </div>
              ))}
            </section>
          ))}
        </div>
        <div className="signoff" style={{ fontSize: footerSize }}>
          <span>Execução do serviço: ____________________</span>
          <span>Conferente final: ____________________</span>
          <span>Data: ____/____/______</span>
        </div>
      </section>
    </div>
  );
}
function PrintHead({ title }: { title: string }) {
  return (
    <header className="a4-head">
      <img src="/logo-monocenter.jpg" alt="Monocenter" />
      <div>
        <h1>MONOCENTER ALINHAMENTO TÉCNICO</h1>
        <p>
          Av. Itavuvu, 5341 - Jd. Santa Cecília - Sorocaba/SP · WhatsApp (15)
          99657-4741
        </p>
        <h2>{title}</h2>
      </div>
    </header>
  );
}
function BudgetHead({
  title,
  approvalBadge = false,
  deliveryForecast = "",
  deliveryNote = "",
  vehicleEntryDate = "",
  vehicleEntryPending = false,
}: {
  title: string;
  approvalBadge?: boolean;
  deliveryForecast?: string;
  deliveryNote?: string;
  vehicleEntryDate?: string;
  vehicleEntryPending?: boolean;
}) {
  return (
    <header className="a4-head budget-head">
      <img src="/logo-monocenter.jpg" alt="Monocenter" />
      <div>
        <h1>MONOCENTER ALINHAMENTO TÉCNICO</h1>
        <p>Av. Itavuvu, 5341 - Jd. Santa Cecília - Sorocaba/SP</p>
        <p>WhatsApp (15) 99657-4741</p>
        <h2>{title}</h2>
      </div>
      <strong className={approvalBadge ? `approval-head-badge${deliveryForecast || vehicleEntryDate || vehicleEntryPending ? " has-delivery" : ""}` : ""}>
        {approvalBadge ? <>
          <span>APROVADO 👍</span>
          {(deliveryForecast || vehicleEntryDate || vehicleEntryPending) && <small className="approval-head-delivery">
            {deliveryForecast && <><i>DATA PREVISTA DE ENTREGA</i><b>{deliveryForecast}</b>{deliveryNote && <em>{deliveryNote}</em>}</>}
            <i className="approval-head-entry-label">DATA DE ENTRADA NA OFICINA</i>
            <b>{vehicleEntryDate || (vehicleEntryPending ? "Aguardando entrada" : "Não informada")}</b>
          </small>}
        </> : DISPLAY_APPT.plate || "SEM PLACA"}
      </strong>
    </header>
  );
}
function Config({
  user,
  techs,
  setTechs,
  holidays,
  setHolidays,
  templates,
  setTemplates,
  footerSize,
  setFooterSize,
  roundStep,
  setRoundStep,
  statusColors,
  setStatusColors,
  quickQuoteServiceIndexes,
  setQuickQuoteServiceIndexes,
}: any) {
  const [name, setName] = useState(""),
    [h, setH] = useState({ date: "", name: "" }),
    [messagesSaved, setMessagesSaved] = useState(false);
  return (
    <section className="page config">
      <div className="card">
        <Title
          a="Avaliadores e técnicos"
          b="Nomes disponíveis no início da avaliação."
        />
        <div className="chips">
          {techs.map((x: string) => (
            <span key={x}>
              {x}
              <button
                onClick={() => setTechs(techs.filter((v: string) => v !== x))}
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <div className="inlineform">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Novo nome"
          />
          <button
            className="primary"
            onClick={() => {
              if (name) {
                setTechs([...techs, name]);
                setName("");
              }
            }}
          >
            Adicionar
          </button>
        </div>
      </div>
      <div className="card">
        <Title
          a="Feriados e emendas"
          b="As datas aparecem destacadas no calendário."
        />
        <div className="holidaylist">
          {holidays.map((x: any) => (
            <div key={x.date}>
              <b>{new Date(x.date + "T12:00").toLocaleDateString("pt-BR")}</b>
              <span>{x.name}</span>
              <button
                onClick={() =>
                  setHolidays(holidays.filter((v: any) => v.date !== x.date))
                }
              >
                Excluir
              </button>
            </div>
          ))}
        </div>
        <div className="inlineform">
          <input
            type="date"
            value={h.date}
            onChange={(e) => setH({ ...h, date: e.target.value })}
          />
          <input
            value={h.name}
            onChange={(e) => setH({ ...h, name: e.target.value })}
            placeholder="Nome do feriado ou emenda"
          />
          <button
            className="primary"
            onClick={() => {
              if (h.date && h.name) {
                setHolidays([...holidays, h]);
                setH({ date: "", name: "" });
              }
            }}
          >
            Adicionar data
          </button>
        </div>
      </div>
      <div className="card">
        <Title
          a="Consulta pela placa"
          b="Recurso preparado para futura integração."
        />
        <p className="info">
          Para preencher modelo e ano automaticamente será necessário conectar
          uma base veicular autorizada. O agendamento já permite deixar placa e
          quilometragem em branco e completar na chegada.
        </p>
      </div>
      <div className="card">
        <Title
          a="Orçamento rápido pelo WhatsApp"
          b="Escolha os serviços que aparecerão no quadro rápido para clientes que pedem somente alinhamento e balanceamento."
        />
        <div className="quick-quote-config-list">
          {SERVICES.map(([name]: any, index: number) => (
            <label key={name}>
              <input
                type="checkbox"
                checked={quickQuoteServiceIndexes.includes(index)}
                onChange={() => setQuickQuoteServiceIndexes(
                  quickQuoteServiceIndexes.includes(index)
                    ? quickQuoteServiceIndexes.filter((item: number) => item !== index)
                    : [...quickQuoteServiceIndexes, index],
                )}
              />
              {name}
            </label>
          ))}
        </div>
        <p className="info">Estes itens já aparecem marcados no orçamento rápido. Você poderá desmarcar algum deles e editar quantidade ou valor antes de gerar a proposta.</p>
        <style>{`.quick-quote-config-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.quick-quote-config-list label{display:flex;align-items:center;gap:8px;padding:9px;border:1px solid #d7e1eb;border-radius:7px;font-size:13px;font-weight:750;background:#fff}.quick-quote-config-list input{width:17px;height:17px}@media(max-width:700px){.quick-quote-config-list{grid-template-columns:1fr}}`}</style>
      </div>
      <div className="card status-colors-card">
        <Title
          a="Cores dos status"
          b="Escolha as cores usadas nos cartões do calendário e da agenda do dia. As alterações ficam salvas para toda a equipe."
        />
        <div className="status-colors-grid">
          {STATUS_COLOR_LABELS.map(([key, label]) => (
            <label className="status-color-row" key={key}>
              <span className="status-color-preview" style={{ background: statusColors[key] || STATUS_COLOR_DEFAULTS[key] }} />
              <b>{label}</b>
              <input
                type="color"
                value={statusColors[key] || STATUS_COLOR_DEFAULTS[key]}
                onChange={(event) => setStatusColors({ ...statusColors, [key]: event.target.value })}
                aria-label={`Escolher cor de ${label}`}
              />
              <input
                className="status-color-code"
                value={statusColors[key] || STATUS_COLOR_DEFAULTS[key]}
                maxLength={7}
                onChange={(event) => {
                  const value = event.target.value.trim();
                  if (/^#[0-9a-fA-F]{0,6}$/.test(value)) setStatusColors({ ...statusColors, [key]: value });
                }}
                onBlur={(event) => {
                  if (!/^#[0-9a-fA-F]{6}$/.test(event.target.value)) setStatusColors({ ...statusColors, [key]: STATUS_COLOR_DEFAULTS[key] });
                }}
                aria-label={`Código da cor de ${label}`}
              />
              <button type="button" onClick={() => setStatusColors({ ...statusColors, [key]: STATUS_COLOR_DEFAULTS[key] })}>Padrão</button>
            </label>
          ))}
        </div>
        <button className="status-reset-all" type="button" onClick={() => setStatusColors(STATUS_COLOR_DEFAULTS)}>Restaurar todas as cores padrão</button>
        <style>{`.status-colors-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:9px}.status-color-row{display:grid;grid-template-columns:18px minmax(135px,1fr) 38px 82px auto;align-items:center;gap:8px;padding:9px 10px;border:1px solid #d8e0e8;border-radius:9px;background:#fff}.status-color-preview{width:18px;height:18px;border:1px solid #7d8a99;border-radius:50%}.status-color-row b{font-size:12px}.status-color-row input[type=color]{width:34px;height:30px;padding:1px;border:1px solid #b9c5d2;border-radius:6px;background:#fff;cursor:pointer}.status-color-code{width:100%;box-sizing:border-box;padding:7px;border:1px solid #b9c5d2;border-radius:6px;text-transform:uppercase;font-weight:800}.status-color-row button,.status-reset-all{border:1px solid #b9c5d2;border-radius:6px;padding:7px 8px;background:#fff;color:#314156;font-size:11px;font-weight:900;cursor:pointer}.status-reset-all{margin-top:12px;border-color:#d71920;color:#b3131b}.app.dark .status-color-row{background:#172231}.app.dark .status-color-code,.app.dark .status-color-row button{background:#111c29;color:#fff}@media(max-width:850px){.status-colors-grid{grid-template-columns:1fr}}`}</style>
      </div>
      <div className="card">
        <Title
          a="Mensagens automáticas"
          b="Edite os textos usados nos lembretes, orçamentos e revisões."
        />
        <div className="templategrid">
          <label>
            Mensagem enviada ao realizar o agendamento
            <textarea
              value={templates.agendamento}
              onChange={(e) => {
                setMessagesSaved(false);
                setTemplates({ ...templates, agendamento: e.target.value });
              }}
            />
            <small>Enviada assim que um novo agendamento é salvo.</small>
          </label>
          <label>
            Pedido de confirmação do agendamento
            <textarea
              value={templates.confirmacao}
              onChange={(e) => {
                setMessagesSaved(false);
                setTemplates({ ...templates, confirmacao: e.target.value });
              }}
            />
            <small>Usada para pedir a confirmação antes do atendimento.</small>
          </label>
          <label>
            Envio de orçamento
            <textarea
              value={templates.orcamento}
              onChange={(e) => {
                setMessagesSaved(false);
                setTemplates({ ...templates, orcamento: e.target.value });
              }}
            />
          </label>
          <label>
            Lembrete de revisão
            <textarea
              value={templates.revisao}
              onChange={(e) => {
                setMessagesSaved(false);
                setTemplates({ ...templates, revisao: e.target.value });
              }}
            />
          </label>
        </div>
        <p className="info">
          Campos disponíveis: {"{cliente}"}, {"{data}"}, {"{hora}"},{" "}
          {"{veiculo}"} e {"{placa}"}.
        </p>
        <button className="primary" onClick={() => setMessagesSaved(true)}>
          {messagesSaved ? "Mensagens salvas" : "Salvar mensagens"}
        </button>
      </div>
      <div className="card">
        <Title
          a="Arredondamento dos produtos"
          b="O preço calculado por custo e margem será arredondado sempre para cima."
        />
        <label className="round-setting">
          Arredondar para múltiplos de
          <select
            value={roundStep}
            onChange={(e) => setRoundStep(+e.target.value)}
          >
            <option value="1">R$ 1,00</option>
            <option value="5">R$ 5,00</option>
            <option value="10">R$ 10,00</option>
            <option value="20">R$ 20,00</option>
          </select>
        </label>
        <p className="info">
          Exemplo: usando R$ 5,00, um preço calculado de R$ 127,30 passa para R$
          130,00.
        </p>
      </div>
      <div className="card">
        <Title
          a="Tamanho do rodapé dos relatórios"
          b="Escolha o tamanho utilizado nas observações e assinaturas."
        />
        <label className="footer-size">
          Tamanho
          <select
            value={footerSize}
            onChange={(e) => setFooterSize(+e.target.value)}
          >
            <option value="10">Normal</option>
            <option value="12">Grande</option>
            <option value="14">Extragrande</option>
          </select>
        </label>
      </div>
      <UserManagement current={user} />
    </section>
  );
}
function UserManagement({ current }: any) {
  const [users, setUsers] = useState<any[]>([]),
    [form, setForm] = useState({
      username: "",
      displayName: "",
      password: "",
      role: "user",
    }),
    [error, setError] = useState(""),
    [loading, setLoading] = useState(true);
  const load = () =>
    fetch("/api/users", { cache: "no-store" })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error);
        setUsers(d.users ?? []);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  useEffect(() => {
    if (current.role !== "admin") {
      setLoading(false);
      return;
    }
    load();
    const timer = setInterval(load, 8000);
    return () => clearInterval(timer);
  }, []);
  const act = async (payload: any) => {
    setError("");
    const r = await fetch("/api/users", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      }),
      d = await r.json();
    if (!r.ok) {
      setError(d.error ?? "Não foi possível concluir");
      return false;
    }
    setUsers(d.users ?? []);
    return true;
  };
  if (current.role !== "admin")
    return (
      <div className="card">
        <Title
          a="Usuários e senhas"
          b="Área disponível somente para administradores."
        />
        <p className="info">
          Peça para Anna ou Gestão criar usuários e alterar acessos.
        </p>
      </div>
    );
  return (
    <div className="card user-management">
      <Title
        a="Usuários e senhas"
        b="Crie acessos, altere senhas ou exclua usuários."
      />
      <div className="new-user">
        <input
          value={form.displayName}
          onChange={(e) => setForm({ ...form, displayName: e.target.value })}
          placeholder="Nome de exibição"
        />
        <input
          value={form.username}
          onChange={(e) => setForm({ ...form, username: e.target.value })}
          placeholder="Usuário para entrar"
        />
        <input
          type="password"
          value={form.password}
          onChange={(e) => setForm({ ...form, password: e.target.value })}
          placeholder="Senha (mínimo 4 caracteres)"
        />
        <select
          value={form.role}
          onChange={(e) => setForm({ ...form, role: e.target.value })}
        >
          <option value="user">Usuário comum</option>
          <option value="admin">Administrador</option>
        </select>
        <button
          className="primary"
          onClick={async () => {
            if (await act({ action: "create", ...form }))
              setForm({
                username: "",
                displayName: "",
                password: "",
                role: "user",
              });
          }}
        >
          + Criar usuário
        </button>
      </div>
      {error && <p className="user-error">{error}</p>}
      {loading ? (
        <p className="info">Carregando usuários…</p>
      ) : (
        <div className="user-list">
          {users.map((account) => (
            <UserRow
              key={account.username}
              account={account}
              current={current}
              act={act}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function UserRow({ account, current, act }: any) {
  const [password, setPassword] = useState("");
  const active = Number(account.active) === 1;
  return (
    <div className={active ? "user-row" : "user-row inactive"}>
      <span>
        <b>{account.displayName}</b>
        <small>
          @{account.username} ·{" "}
          {account.role === "admin" ? "Administrador" : "Usuário comum"} ·{" "}
          {active ? "Ativo" : "Excluído"}
        </small>
      </span>
      {active && (
        <>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Nova senha"
          />
          <button
            onClick={async () => {
              if (
                await act({
                  action: "password",
                  username: account.username,
                  password,
                })
              )
                setPassword("");
            }}
          >
            Alterar senha
          </button>
          <button
            className="danger"
            disabled={account.username === current.username}
            onClick={() => {
              if (confirm(`Excluir o acesso de ${account.displayName}?`))
                act({ action: "delete", username: account.username });
            }}
          >
            Excluir
          </button>
        </>
      )}
      {!active && (
        <button
          onClick={() => act({ action: "restore", username: account.username })}
        >
          Reativar acesso
        </button>
      )}
    </div>
  );
}

function PurchaseOrders({
  appointments,
  checks,
  setChecks,
  orderStates,
  setOrderStates,
  setWorkOrder,
  currentUser,
}: any) {
  const [filter, setFilter] = useState<"all" | "open" | "closed">("all"),
    [expanded, setExpanded] = useState<Record<string, boolean>>({}),
    [printGroup, setPrintGroup] = useState<any>(null);
  useEffect(() => {
    if (!printGroup) return;
    document.body.classList.add("print-purchase-order");
    const timer = window.setTimeout(() => window.print(), 80),
      finish = () => {
        document.body.classList.remove("print-purchase-order");
        setPrintGroup(null);
      };
    window.addEventListener("afterprint", finish, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("afterprint", finish);
      document.body.classList.remove("print-purchase-order");
    };
  }, [printGroup]);
  const rows = useMemo(() => {
    // Um serviço agendado pode ter a ficha original e a cópia da agenda.
    // Antes, a primeira encontrada era usada e podia trazer peças que já
    // haviam sido removidas no orçamento mais recente. Para compra, vale
    // sempre a última versão salva daquele mesmo atendimento.
    const latestAppointments = new Map<number, Appt>();
    const lastChangeAt = (appointment: Appt) =>
      Math.max(
        Number(appointment._updatedAt) || 0,
        Date.parse(appointment.lastEditedAt || "") || 0,
        Date.parse(appointment.budgetEditedAt || "") || 0,
      );
    for (const appointment of appointments as Appt[]) {
      if (
        !appointment.budget ||
        appointment.budget.processStatus === "Finalizado" ||
        appointment.status === "faltou" ||
        (appointment.status !== "servico" && !appointment.serviceScheduled)
      )
        continue;
      const ownerId = appointment.sourceAppointmentId ?? appointment.id;
      const current = latestAppointments.get(ownerId);
      if (!current || lastChangeAt(appointment) >= lastChangeAt(current))
        latestAppointments.set(ownerId, appointment);
    }
    const unique = new Map<string, any>();
    for (const [ownerId, appointment] of latestAppointments) {
      const excludedEvaluationItems =
        appointment.evaluation?.quoteExclusions ?? {};
      appointment.budget.parts.forEach((part: any, index: number) => {
        if (!part.item?.trim() || Number(part.qty) <= 0) return;
        // Em atendimentos antigos a exclusão já foi salva na avaliação,
        // embora a lista física de peças ainda tenha a versão anterior.
        // A exclusão é a regra final: peça retirada não entra na compra.
        if (
          part.evaluationIndex &&
          excludedEvaluationItems[part.evaluationIndex]
        )
          return;
        const key = `${ownerId}:${index}`;
        if (!unique.has(key))
          unique.set(key, {
            key,
            ownerId,
            appointment,
            part,
            serviceDate:
              appointment.serviceScheduledFor || appointment.date || "",
          });
      });
    }
    return [...unique.values()].sort((a, b) => {
      const aState = checks[a.key]?.received
          ? 2
          : checks[a.key]?.ordered
            ? 1
            : 0,
        bState = checks[b.key]?.received ? 2 : checks[b.key]?.ordered ? 1 : 0;
      return (
        aState - bState ||
        a.serviceDate.localeCompare(b.serviceDate) ||
        a.part.item.localeCompare(b.part.item, "pt-BR")
      );
    });
  }, [appointments, checks]);
  const itemCounts = {
      pending: rows.filter((row) => !checks[row.key]?.ordered).length,
      ordered: rows.filter(
        (row) => checks[row.key]?.ordered && !checks[row.key]?.received,
      ).length,
      received: rows.filter((row) => checks[row.key]?.received).length,
    },
    allGroups = rows.reduce((result: any[], row: any) => {
      let group = result.find((item) => item.ownerId === row.ownerId);
      if (!group) {
        group = {
          ownerId: row.ownerId,
          appointment: row.appointment,
          serviceDate: row.serviceDate,
          rows: [],
        };
        result.push(group);
      }
      group.rows.push(row);
      return result;
    }, []),
    groups = allGroups
      .map((group: any) => {
        const savedState: PurchaseOrderState = orderStates[group.ownerId] ?? {
            closed: false,
          },
          allReceived =
            group.rows.length > 0 &&
            group.rows.every((row: any) => checks[row.key]?.received),
          totalQuantity = group.rows.reduce(
            (total: number, row: any) => total + (Number(row.part.qty) || 0),
            0,
          );
        return { ...group, savedState, allReceived, totalQuantity };
      })
      .filter((group: any) => {
        if (filter === "open") return !group.savedState.closed;
        if (filter === "closed") return group.savedState.closed;
        return true;
      })
      .sort(
        (a: any, b: any) =>
          Number(a.savedState.closed) - Number(b.savedState.closed) ||
          a.serviceDate.localeCompare(b.serviceDate),
      ),
    orderCounts = {
      all: allGroups.length,
      open: allGroups.filter(
        (group: any) => !orderStates[group.ownerId]?.closed,
      ).length,
      closed: allGroups.filter(
        (group: any) => orderStates[group.ownerId]?.closed,
      ).length,
    },
    update = (
      ownerId: number,
      key: string,
      patch: Partial<PurchaseCheck>,
    ) => {
      setChecks((current: Record<string, PurchaseCheck>) => {
        const previous = current[key];
        return {
          ...current,
          [key]: {
            ...previous,
            ...patch,
            ordered: patch.ordered ?? previous?.ordered ?? false,
            received: patch.received ?? previous?.received ?? false,
            note: patch.note ?? previous?.note ?? "",
            updatedAt: new Date().toISOString(),
          },
        };
      });
      if (orderStates[ownerId]?.closed)
        setOrderStates(
          (current: Record<string, PurchaseOrderState>) => ({
            ...current,
            [ownerId]: { closed: false },
          }),
        );
    },
    closeOrder = (ownerId: number) => {
      setOrderStates((current: Record<string, PurchaseOrderState>) => ({
        ...current,
        [ownerId]: {
          closed: true,
          closedAt: new Date().toISOString(),
          closedBy: currentUser,
        },
      }));
      setExpanded((current) => ({ ...current, [ownerId]: false }));
    },
    reopenOrder = (ownerId: number) => {
      setOrderStates((current: Record<string, PurchaseOrderState>) => ({
        ...current,
        [ownerId]: { closed: false },
      }));
      setExpanded((current) => ({ ...current, [ownerId]: true }));
    };
  return (
    <section className="page purchase-page">
      <style>{`
        .purchase-print-sheet{display:none}
        .purchase-order-actions .print-order{border-color:#2563eb;background:#eef5ff;color:#174ea6}
        @media print{
          @page{size:A4 portrait;margin:0}
          html:has(body.print-purchase-order),body.print-purchase-order{width:210mm!important;min-height:0!important;height:auto!important;margin:0!important;padding:0!important;overflow:visible!important;background:#fff!important;color:#111!important}
          body.print-purchase-order *{visibility:hidden!important}
          body.print-purchase-order .purchase-print-sheet,
          body.print-purchase-order .purchase-print-sheet *{visibility:visible!important}
          body.print-purchase-order .purchase-page{position:static!important;width:210mm!important;height:auto!important;min-height:0!important;margin:0!important;padding:0!important;overflow:visible!important}
          body.print-purchase-order .purchase-page>*:not(.purchase-print-sheet):not(style){display:none!important}
          body.print-purchase-order .purchase-print-sheet{display:block!important;position:relative!important;z-index:999999;top:auto!important;left:auto!important;width:210mm!important;height:auto!important;min-height:0!important;box-sizing:border-box;margin:0!important;padding:7mm 9mm 10mm!important;overflow:visible!important;background:#fff!important;color:#111!important;font-family:Arial,sans-serif}
          .purchase-print-head{display:grid!important;grid-template-columns:1fr auto;gap:4mm;align-items:start;padding-bottom:2mm;border-bottom:1.5px solid #111}
          .purchase-print-brand{display:grid;gap:1mm}.purchase-print-brand b{font-size:15px;letter-spacing:.04em}.purchase-print-brand small{font-size:8px;text-transform:uppercase}
          .purchase-print-title{text-align:right}.purchase-print-title b{display:block;font-size:14px}.purchase-print-title span{font-size:9px}
          .purchase-print-meta{display:grid;grid-template-columns:1.2fr .8fr 1.2fr .8fr;gap:5mm;padding:2.5mm 0;font-size:9px}.purchase-print-meta span{display:grid;gap:.5mm}.purchase-print-meta small{font-size:7px;font-weight:700;text-transform:uppercase}.purchase-print-meta b{font-size:9px}.purchase-print-meta .purchase-print-main-data b{font-size:12px;line-height:1.05}
          .mercosul-plate{display:inline-grid!important;grid-template-rows:3.2mm 1fr;box-sizing:border-box;width:30mm;min-width:30mm;height:12mm;border:.45mm solid #162f82!important;border-radius:1.2mm;overflow:hidden;background:#f8f8f7!important;color:#080808!important;font-family:Arial,Helvetica,sans-serif!important;font-style:normal!important;line-height:1}.mercosul-plate-top{display:grid!important;grid-template-columns:1fr 1fr auto;align-items:center;padding:0 1mm;background:#153891!important;color:#fff!important;font-size:4.2pt!important;letter-spacing:.28mm}.mercosul-plate-top b{font-size:4.2pt!important;font-weight:900!important}.mercosul-plate-top i{position:relative;width:4.2mm;height:2.5mm;border-radius:.3mm;background:#159447}.mercosul-plate-top i:after{position:absolute;content:"";inset:.45mm 1.2mm;background:#f6d64a;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}.mercosul-plate>strong{display:flex!important;align-items:center;justify-content:center;padding-top:.2mm;color:#090909!important;font-size:12.5pt!important;font-weight:900!important;letter-spacing:1.15mm!important;white-space:nowrap}.purchase-print-meta .mercosul-plate{margin-top:.3mm}
          .purchase-print-table{width:100%;border-collapse:collapse;font-size:10px;break-inside:auto;page-break-inside:auto}.purchase-print-table thead{display:table-header-group}.purchase-print-table tr{break-inside:avoid;page-break-inside:avoid}.purchase-print-table th,.purchase-print-table td{padding:1.65mm 1.7mm;border:1px solid #888;vertical-align:top}.purchase-print-table th{background:#eceff3!important;font-size:8px;text-align:left;text-transform:uppercase;-webkit-print-color-adjust:exact;print-color-adjust:exact}.purchase-print-table td:first-child>b{font-size:10.5px}.purchase-print-table td:nth-child(2)>b{font-size:9.5px}.purchase-print-table .number{text-align:right;white-space:nowrap;font-size:9.5px}.purchase-print-table small{display:block;margin-top:.45mm;color:#444;font-size:8.5px}
          .purchase-print-total{display:flex;justify-content:flex-end;gap:5mm;padding:2mm 1mm;border-bottom:1px solid #999;font-size:10px}.purchase-print-total strong{min-width:28mm;text-align:right}
          .purchase-print-note{min-height:10mm;padding:2mm 0;border-bottom:1px solid #999;font-size:8px}.purchase-print-note b{display:block;margin-bottom:1mm;text-transform:uppercase}.purchase-print-note p{margin:0;white-space:pre-wrap}
          .purchase-print-signatures{display:grid;grid-template-columns:1fr 1fr;gap:14mm;margin-top:8mm;font-size:8px;text-align:center}.purchase-print-signatures span{padding-top:1.5mm;border-top:1px solid #333}
          .purchase-print-footer{display:flex;justify-content:space-between;margin-top:6mm;border-top:1px solid #bbb;padding-top:2mm;color:#555;font-size:7px;break-inside:avoid;page-break-inside:avoid}
          .purchase-print-cut-line{display:none!important}
        }
      `}</style>
      {printGroup && (
        <article className="purchase-print-sheet">
          <div className="purchase-print-head">
            <span className="purchase-print-brand">
              <b>MONOCENTER</b>
              <small>Alinhamento Técnico</small>
            </span>
            <span className="purchase-print-title">
              <b>PEDIDO DE COMPRA</b>
              <span>OS {printGroup.appointment.workOrder || "Sem número"}</span>
            </span>
          </div>
          <section className="purchase-print-meta">
            <span className="purchase-print-main-data"><small>Cliente</small><b>{printGroup.appointment.client}</b></span>
            <span><small>Data do serviço</small><b>{printGroup.serviceDate ? new Date(`${printGroup.serviceDate}T12:00:00`).toLocaleDateString("pt-BR") : "Não informada"}</b></span>
            <span className="purchase-print-main-data"><small>Veículo</small><b>{printGroup.appointment.vehicle || "Não informado"}</b></span>
            <span><small>Placa</small><MercosulPlate plate={printGroup.appointment.plate} /></span>
          </section>
          <table className="purchase-print-table">
            <thead><tr><th>Peça / marca</th><th>Fornecedor / código</th><th>Qtd.</th><th>Custo unit.</th><th>Total</th></tr></thead>
            <tbody>
              {printGroup.rows.map(({ key, part }: any) => (
                <tr key={key}>
                  <td><b>{part.item}</b><small>{part.brand || "Marca não informada"}</small></td>
                  <td><b>{part.supplier || "\u00a0"}</b><small>{part.code ? `Cód. ${part.code}` : "\u00a0"}</small></td>
                  <td className="number">{part.qty}</td>
                  <td className="number">{Number(part.cost) > 0 ? brl(Number(part.cost)) : "\u00a0"}</td>
                  <td className="number"><b>{Number(part.cost) > 0 ? brl((Number(part.qty) || 0) * Number(part.cost)) : "\u00a0"}</b></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="purchase-print-total">
            <b>Total do pedido</b>
            <strong>{printGroup.rows.some((row: any) => Number(row.part.cost) > 0) ? brl(printGroup.rows.reduce((total: number, row: any) => total + (Number(row.part.qty) || 0) * (Number(row.part.cost) || 0), 0)) : "\u00a0"}</strong>
          </div>
          <div className="purchase-print-note"><b>Observações</b><p>{printGroup.rows.map(({ key }: any) => checks[key]?.note).filter(Boolean).join("\n") || ""}</p></div>
          <div className="purchase-print-signatures"><span>Responsável pela compra</span><span>Conferência / recebimento</span></div>
          <div className="purchase-print-footer"><span>Impresso em {new Date().toLocaleString("pt-BR")}</span><span>Pedido de compra</span></div>
          <div className="purchase-print-cut-line" aria-hidden="true" />
        </article>
      )}
      <div className="purchase-summary">
        <button
          className={filter === "all" ? "active" : ""}
          onClick={() => setFilter("all")}
        >
          Todos os pedidos <b>{orderCounts.all}</b>
        </button>
        <button
          className={filter === "open" ? "active pending" : ""}
          onClick={() => setFilter("open")}
        >
          Pedidos abertos <b>{orderCounts.open}</b>
        </button>
        <button
          className={filter === "closed" ? "active received" : ""}
          onClick={() => setFilter("closed")}
        >
          Pedidos fechados <b>{orderCounts.closed}</b>
        </button>
      </div>
      <div className="purchase-guidance">
        <b>Conferência do pedido</b>
        <span>
          Primeiro marque “Comprado”. Quando a peça chegar, marque “Recebido e
          conferido”. Depois clique em “Salvar e fechar pedido”.
        </span>
        <small className="purchase-item-totals">
          Peças: <b>{itemCounts.pending}</b> a comprar · <b>{itemCounts.ordered}</b>{" "}
          compradas · <b>{itemCounts.received}</b> conferidas
        </small>
      </div>
      {groups.length === 0 ? (
        <div className="emptyday">
          Nenhum pedido encontrado nesta situação. Os itens aparecerão após o
          orçamento ser aprovado ou o serviço ser agendado.
        </div>
      ) : (
        <div className="purchase-os-list">
          {groups.map((group: any) => {
            const isClosed = group.savedState.closed,
              isExpanded = expanded[group.ownerId] ?? false,
              pendingToClose = group.rows.filter(
                (row: any) => !checks[row.key]?.received,
              ).length;
            return (
            <section
              className={`purchase-os-card ${isClosed ? "closed" : "open"}`}
              key={group.ownerId}
            >
              <button
                type="button"
                className="purchase-os-summary"
                aria-expanded={isExpanded}
                onClick={() =>
                  setExpanded((current) => ({
                    ...current,
                    [group.ownerId]: !isExpanded,
                  }))
                }
              >
                <span className="purchase-os-chevron">
                  {isExpanded ? "▾" : "▸"}
                </span>
                <span>
                  <small>OS</small>
                  <b>{group.appointment.workOrder || "Sem número"}</b>
                </span>
                <span className="purchase-os-customer">
                  <small>Cliente / veículo</small>
                  <b>
                    {group.appointment.client} ·{" "}
                    {group.appointment.vehicle || "Veículo não informado"} ·{" "}
                    {group.appointment.plate || "Sem placa"}
                  </b>
                </span>
                <span>
                  <small>Resumo</small>
                  <b>
                    {group.rows.length} {group.rows.length === 1 ? "item" : "itens"}
                    {" · "}{group.totalQuantity} peças
                  </b>
                </span>
                <strong className={`purchase-order-badge ${isClosed ? "closed" : "open"}`}>
                  {isClosed ? "FECHADO" : "ABERTO"}
                </strong>
              </button>
              {isExpanded && (
                <>
              <header className="purchase-os-head">
                <label>
                  <span>Número da OS</span>
                  <input
                    value={group.appointment.workOrder ?? ""}
                    placeholder="Digite a OS"
                    onChange={(event) =>
                      setWorkOrder(group.ownerId, event.target.value)
                    }
                  />
                </label>
                <span>
                  <small>Cliente / veículo</small>
                  <b>
                    {group.appointment.client} ·{" "}
                    {group.appointment.vehicle || "Veículo não informado"} ·{" "}
                    {group.appointment.plate || "Sem placa"}
                  </b>
                </span>
                <span>
                  <small>Data do serviço</small>
                  <b>
                    {group.serviceDate
                      ? new Date(
                          `${group.serviceDate}T12:00:00`,
                        ).toLocaleDateString("pt-BR")
                      : "Não informada"}
                  </b>
                </span>
              </header>
              <div className="purchase-os-columns" aria-hidden="true">
                <b>Peça / fornecedor</b>
                <b>Qtd.</b>
                <b>Comprado</b>
                <b>Conferido</b>
              </div>
              <div className="purchase-os-items">
                {group.rows.map(({ key, part }: any) => {
                  const state: PurchaseCheck = checks[key] ?? {
                    ordered: false,
                    received: false,
                    note: "",
                  };
                  return (
                    <div
                      className={`purchase-os-row ${
                        state.received
                          ? "received"
                          : state.ordered
                            ? "ordered"
                            : "pending"
                      }`}
                      key={key}
                    >
                      <span className="purchase-os-part">
                        <b>{part.item}</b>
                        <small>
                          {part.brand || "Marca não informada"} ·{" "}
                          {part.supplier || "Fornecedor não informado"} · Cód.{" "}
                          {part.code || "não informado"}
                        </small>
                      </span>
                      <strong className="purchase-os-qty">{part.qty}</strong>
                      <label
                        className="purchase-os-tick"
                        title={
                          state.orderedBy
                            ? `Comprado por ${state.orderedBy}`
                            : "Marcar como comprado"
                        }
                      >
                        <input
                          type="checkbox"
                          checked={state.ordered}
                          onChange={(event) =>
                            update(group.ownerId, key, {
                              ordered: event.target.checked,
                              received: event.target.checked
                                ? state.received
                                : false,
                              orderedBy: event.target.checked
                                ? currentUser
                                : undefined,
                              receivedBy: event.target.checked
                                ? state.receivedBy
                                : undefined,
                            })
                          }
                        />
                        <span>Comprado</span>
                      </label>
                      <label
                        className="purchase-os-tick"
                        title={
                          state.receivedBy
                            ? `Conferido por ${state.receivedBy}`
                            : "Marcar como recebido e conferido"
                        }
                      >
                        <input
                          type="checkbox"
                          checked={state.received}
                          onChange={(event) =>
                            update(group.ownerId, key, {
                              ordered: event.target.checked
                                ? true
                                : state.ordered,
                              received: event.target.checked,
                              orderedBy: event.target.checked
                                ? state.orderedBy || currentUser
                                : state.orderedBy,
                              receivedBy: event.target.checked
                                ? currentUser
                                : undefined,
                            })
                          }
                        />
                        <span>Conferido</span>
                      </label>
                    </div>
                  );
                })}
              </div>
              <footer className="purchase-order-actions">
                <button
                  type="button"
                  className="print-order"
                  onClick={() => setPrintGroup(group)}
                >
                  Imprimir pedido
                </button>
                {isClosed ? (
                  <>
                    <span className="purchase-order-saved">
                      ✓ Pedido fechado
                      {group.savedState.closedBy
                        ? ` por ${group.savedState.closedBy}`
                        : ""}
                    </span>
                    <button type="button" onClick={() => reopenOrder(group.ownerId)}>
                      Reabrir pedido
                    </button>
                  </>
                ) : (
                  <>
                    <span className={group.allReceived ? "ready" : "waiting"}>
                      {group.allReceived
                        ? "✓ Todas as peças foram conferidas."
                        : `Falta conferir ${pendingToClose} ${pendingToClose === 1 ? "item" : "itens"}.`}
                    </span>
                    <button
                      type="button"
                      className="close-order"
                      disabled={!group.allReceived}
                      onClick={() => closeOrder(group.ownerId)}
                    >
                      Salvar e fechar pedido
                    </button>
                  </>
                )}
              </footer>
                </>
              )}
            </section>
            );
          })}
        </div>
      )}
    </section>
  );
}

function History() {
  const [events, setEvents] = useState<any[]>([]),
    [query, setQuery] = useState("");
  useEffect(() => {
    fetch("/api/state", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setEvents(d.audit ?? []))
      .catch(() => {});
  }, []);
  const filtered = events.filter((x) =>
    `${x.username} ${x.action} ${x.entity} ${x.detail}`
      .toLocaleLowerCase("pt-BR")
      .includes(query.toLocaleLowerCase("pt-BR")),
  );
  return (
    <section className="page">
      <div className="historyhead">
        <b>
          ↺ <strong>{filtered.length}</strong> alterações registradas
        </b>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cliente, placa ou usuário..."
        />
      </div>
      <div className="timeline">
        {filtered.length === 0 && (
          <div className="emptyday">Nenhuma alteração registrada ainda.</div>
        )}
        {filtered.map((x) => (
          <div className="event" key={x.id}>
            <time>
              {new Date(x.createdAt).toLocaleString("pt-BR", {
                day: "2-digit",
                month: "2-digit",
                hour: "2-digit",
                minute: "2-digit",
              })}
            </time>
            <i />
            <span>
              <b>{x.username}</b>
              <p>{x.action}</p>
              <small>
                {x.entity}
                {x.detail ? ` · ${x.detail}` : ""}
              </small>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
function AttendanceSummary({
  appointment,
  currentUser,
  roundStep,
  onBack,
  onEditConference,
  onSaveGeometry,
}: any) {
  const [summaryView, setSummaryView] = useState<"summary" | "geometry">("summary");
  const budget = appointment.budget ?? {
      parts: [],
      selectedServices: [],
      serviceQty: {},
      manualServices: [],
    },
    evaluated = [...ITEMS, ...(appointment.evaluation?.custom ?? [])]
      .map((name, i) => ({
        name,
        state: appointment.evaluation?.status?.[i + 1] ?? "",
        quoted: !!appointment.evaluation?.quoteItems?.[i + 1],
      }))
      .filter((item) => item.state && item.state !== "na"),
    partsTotal = budget.parts.reduce(
      (sum: number, part: any) => sum + part.qty * saleOf(part, roundStep),
      0,
    ),
    servicesTotal =
      budget.selectedServices.reduce(
        (sum: number, index: number) =>
          sum +
          servicePrice(index, budget.servicePrices, budget.serviceCourtesy) *
            (budget.serviceQty[index] ?? 0),
        0,
      ) +
      budget.manualServices.reduce(
        (sum: number, service: any) => sum + service.qty * service.value,
        0,
      ),
    stateName = (state: string) =>
      state === "g"
        ? "Bom"
        : state === "y"
          ? "Atenção"
          : state === "r"
            ? "Troca urgente"
            : "Não avaliado",
    conferenceLabel = (item: string, tri: boolean) =>
      tri
        ? appointment.conference?.checks?.[item + "-ok"]
          ? "Conferido"
          : appointment.conference?.checks?.[item + "-na"]
            ? "Não se aplica"
            : "Não marcado"
        : appointment.conference?.checks?.[item]
          ? "Conferido"
          : "Não marcado",
    checkedConferenceItems = [
      ...FRONT.filter((item) => appointment.conference?.checks?.[item + "-ok"]),
      ...REAR.filter((item) => appointment.conference?.checks?.[item + "-ok"]),
      ...SAFE.filter((item) => appointment.conference?.checks?.[item]),
      ...TQ.filter((item) => appointment.conference?.checks?.[item]),
    ];
  const finalization = appointment.conference?.finalization,
    performedBy =
      finalization?.executor?.trim() ||
      finalization?.technician?.trim() ||
      appointment.review?.reviewer?.trim() ||
      appointment.tech?.trim() ||
      "Não informado",
    checkedBy =
      finalization?.checker?.trim() ||
      appointment.conference?.finalizedBy?.trim() ||
      "Não informado",
    finalizedBy =
      appointment.conference?.finalizedBy?.trim() || checkedBy,
    finalizedAt = appointment.conference?.finalizedAt
      ? new Date(appointment.conference.finalizedAt).toLocaleString("pt-BR")
      : "Data não registrada";
  const shareAsPdf = () => {
    document.body.classList.add("print-attendance-summary");
    const cleanup = () =>
      document.body.classList.remove("print-attendance-summary");
    window.addEventListener("afterprint", cleanup, { once: true });
    setTimeout(() => window.print(), 50);
    setTimeout(cleanup, 15000);
  };
  if (summaryView === "geometry") {
    return (
      <GeometryTechnicalReport
        appointment={appointment}
        currentUser={currentUser}
        onBack={() => setSummaryView("summary")}
        onSave={onSaveGeometry}
      />
    );
  }
  return (
    <section className="page attendance-summary">
      <Vehicle />
      <div className="completion-banner">
        <span>
          <b>✓ {completedAttendanceLabel(appointment)}</b>
          <small>
            Finalizado em{" "}
            {appointment.conference?.finalizedAt
              ? new Date(appointment.conference.finalizedAt).toLocaleString(
                  "pt-BR",
                )
              : "data não registrada"}
          </small>
        </span>
        <strong>{completedAttendanceLabel(appointment)}</strong>
      </div>
      <div className="summary-card">
        <h2>Responsáveis pelo atendimento</h2>
        <p>
          <b>Técnico avaliador:</b> {appointment.tech || "Não informado"}
        </p>
        <p>
          <b>Avaliação registrada por:</b>{" "}
          {appointment.evaluationRecordedBy || "Não informado"}
        </p>
        <p>
          <b>Orçamento preenchido por:</b>{" "}
          {appointment.budgetEditedBy || "Não informado"}
        </p>
        <p>
          <b>Última edição:</b> {appointment.lastEditedBy || "Não informado"}
          {appointment.lastEditedAt
            ? ` em ${new Date(appointment.lastEditedAt).toLocaleString("pt-BR")}`
            : ""}
        </p>
      </div>
      <div className="summary-card">
        <h2>1. Avaliação do veículo</h2>
        {evaluated.length ? (
          <div className="summary-list">
            {evaluated.map((item, i) => (
              <div className={`summary-state state-${item.state}`} key={i}>
                <span>{item.name}</span>
                <b>{stateName(item.state)}</b>
                {item.quoted && <small>Incluído no orçamento</small>}
              </div>
            ))}
          </div>
        ) : (
          <p>Nenhum estado de peça foi registrado.</p>
        )}
      </div>
      <div className="summary-card">
        <h2>2. Orçamento aprovado</h2>
        <h3>Peças</h3>
        {budget.parts.map((part: any, i: number) => (
          <div className="summary-budget-line" key={i}>
            <b>{part.qty}x</b>
            <span>
              {part.item} {part.brand}
            </span>
            <strong>{brl(part.qty * saleOf(part, roundStep))}</strong>
          </div>
        ))}
        <h3>Serviços e mão de obra</h3>
        {budget.selectedServices.map((index: number) => (
          <div className="summary-budget-line" key={index}>
            <b>{budget.serviceQty[index] ?? 0}x</b>
            <span>{SERVICES[index][0]}</span>
            <strong>
              {serviceIsComplimentary(index, budget.serviceCourtesy)
                ? "Cortesia"
                : brl(
                    servicePrice(index, budget.servicePrices, budget.serviceCourtesy) *
                      (budget.serviceQty[index] ?? 0),
                  )}
            </strong>
          </div>
        ))}
        {budget.manualServices
          .filter((service: any) => service.name)
          .map((service: any, i: number) => (
            <div className="summary-budget-line" key={`manual-${i}`}>
              <b>{service.qty}x</b>
              <span>{service.name}</span>
              <strong>{brl(service.qty * service.value)}</strong>
            </div>
          ))}
        <div className="summary-total">
          Total aprovado <b>{brl(partsTotal + servicesTotal)}</b>
        </div>
      </div>
      <div className="summary-card">
        <h2>3. Conferência final</h2>
        <div className="checked-conference-overview">
          <b>Itens marcados como conferidos</b>
          {checkedConferenceItems.length ? (
            <div>
              {checkedConferenceItems.map((item) => (
                <span key={item}>✓ {item}</span>
              ))}
            </div>
          ) : (
            <small>Nenhum item foi marcado como conferido.</small>
          )}
        </div>
        <div className="conference-summary">
          {[
            ["Suspensão dianteira", FRONT, true],
            ["Suspensão traseira", REAR, true],
            ["Conferência de segurança", SAFE, false],
            ["Torques de segurança", TQ, false],
          ].map(([title, list, tri]: any) => (
            <section key={title}>
              <h3>{title}</h3>
              {list.map((item: string) => (
                <div key={item}>
                  <span>{item}</span>
                  <b>{conferenceLabel(item, tri)}</b>
                </div>
              ))}
            </section>
          ))}
        </div>
        <section className="attendance-responsibles">
          <h3>Responsáveis pela execução e conferência</h3>
          <div>
            <p>
              <small>Serviço executado por</small>
              <b>{performedBy}</b>
            </p>
            <p>
              <small>Serviço conferido por</small>
              <b>{checkedBy}</b>
            </p>
            <p>
              <small>Finalização registrada por</small>
              <b>{finalizedBy}</b>
              <span>{finalizedAt}</span>
            </p>
          </div>
        </section>
      </div>
      {appointment.geometryReport && (
        <section className="summary-card saved-geometry-summary">
          <div>
            <h2>Laudo de geometria</h2>
            <p>
              Laudo salvo{appointment.geometryReport.savedAt
                ? ` em ${new Date(appointment.geometryReport.savedAt).toLocaleString("pt-BR")}`
                : " para este atendimento"}.
            </p>
          </div>
          <button
            type="button"
            className="geometry-report"
            onClick={() => setSummaryView("geometry")}
          >
            Abrir laudo salvo
          </button>
        </section>
      )}
      <div className="summary-actions">
        <button onClick={onBack}>← Voltar à agenda</button>
        <button className="geometry-report" onClick={() => setSummaryView("geometry")}>
          {appointment.geometryReport ? "Abrir laudo salvo" : "Importar laudo de geometria"}
        </button>
        <button className="share-pdf" onClick={shareAsPdf}>
          Compartilhar em PDF
        </button>
        <button className="primary" onClick={onEditConference}>
          Editar conferência
        </button>
      </div>
      <style>{`
        .attendance-responsibles{margin-top:18px;border:1px solid #d8e0e8;border-radius:12px;overflow:hidden;background:#f8fafc}
        .attendance-responsibles>h3{margin:0;padding:12px 15px;background:#111d2b;color:#fff;font-size:16px}
        .attendance-responsibles>div{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:1px;background:#d8e0e8}
        .attendance-responsibles p{display:flex;flex-direction:column;gap:4px;margin:0;padding:14px;background:#fff;min-width:0}
        .attendance-responsibles small{color:#667085;font-weight:700}
        .attendance-responsibles b{font-size:16px;overflow-wrap:anywhere}
        .attendance-responsibles span{font-size:12px;color:#667085}
        .summary-actions .share-pdf{background:#087f45;color:#fff;border-color:#087f45}
        .summary-actions .geometry-report{background:#111d2b;color:#fff;border-color:#111d2b}
        .saved-geometry-summary{display:flex;align-items:center;justify-content:space-between;gap:16px;border-color:#91cba7;background:#f3fbf5}.saved-geometry-summary h2{margin-bottom:5px;color:#176b3a}.saved-geometry-summary p{margin:0;color:#376c4a}.saved-geometry-summary .geometry-report{flex:0 0 auto;border:1px solid #176b3a;border-radius:8px;padding:10px 13px;background:#176b3a;color:#fff;font-weight:900;cursor:pointer}
        @media(max-width:700px){
          .attendance-responsibles>div{grid-template-columns:1fr}
          .saved-geometry-summary{align-items:stretch;flex-direction:column}
          .attendance-summary .summary-actions{display:grid;grid-template-columns:1fr;gap:10px}
          .attendance-summary .summary-actions button{width:100%}
        }
        @media print{
          body.print-attendance-summary *{visibility:hidden!important}
          body.print-attendance-summary .attendance-summary,
          body.print-attendance-summary .attendance-summary *{visibility:visible!important}
          body.print-attendance-summary .attendance-summary{position:absolute!important;left:0!important;top:0!important;width:100%!important;max-width:none!important;margin:0!important;padding:12mm!important;background:#fff!important;color:#111!important;overflow:visible!important}
          body.print-attendance-summary .summary-actions{display:none!important}
          body.print-attendance-summary .summary-card,
          body.print-attendance-summary .attendance-responsibles{break-inside:avoid;page-break-inside:avoid}
          body.print-attendance-summary .printheader{display:block!important}
          body.print-attendance-summary .attendance-responsibles>h3{background:#111d2b!important;color:#fff!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}
          @page{size:A4;margin:10mm}
        }
      `}</style>
    </section>
  );
}

const GEOMETRY_FIELDS = [
  ["Camber dianteiro", "", "", false],
  ["Caster", "", "", false],
  ["Convergência dianteira", "", "", false],
  ["Convergência total dianteira", "", "", true],
  ["KPI / SAI", "", "", false],
  ["Ângulo de inclusão", "", "", false],
  ["Setback dianteira", "", "", true],
  ["Camber traseiro", "", "", false],
  ["Convergência traseira", "", "", false],
  ["Convergência total traseira", "", "", true],
  ["Ângulo de impulsão", "", "", true],
  ["Setback traseira", "", "", true],
];

function GeometryReportsHub({
  appointments,
  drafts,
  currentUser,
  onCreateDraft,
  onSaveDraft,
  onSaveAppointment,
  onLinkDraft,
}: any) {
  const inProgress = (appointments as Appt[])
    .filter(
      (appointment) =>
        !isEmployeeAbsence(appointment) &&
        appointment.budget?.processStatus !== "Finalizado" &&
        appointment.inProgress,
    )
    .sort(
      (first, second) =>
        second.date.localeCompare(first.date) ||
        first.time.localeCompare(second.time, "pt-BR", { numeric: true }),
    );
  const [workspace, setWorkspace] = useState<
    { kind: "appointment" | "draft"; id: number } | null
  >(null);
  const [showStandaloneForm, setShowStandaloneForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [hubMessage, setHubMessage] = useState("");
  const [linkTargets, setLinkTargets] = useState<Record<number, string>>({});
  const [standaloneForm, setStandaloneForm] = useState({
    client: "",
    vehicle: "",
    plate: "",
    km: "",
  });
  const selectedAppointment = workspace?.kind === "appointment"
    ? (appointments as Appt[]).find((item) => item.id === workspace.id)
    : null;
  const selectedDraft = workspace?.kind === "draft"
    ? (drafts as StandaloneGeometryReport[]).find((item) => item.id === workspace.id)
    : null;

  if (selectedAppointment) {
    return (
      <div className="geometry-hub-workspace">
        <div className="geometry-link-context">
          <span><small>LAUDO VINCULADO AO ATENDIMENTO</small><b>{selectedAppointment.client}</b></span>
          <span><small>VEÍCULO</small><b>{selectedAppointment.vehicle || "Não informado"}</b></span>
          <span><small>PLACA</small><b>{selectedAppointment.plate || "Sem placa"}</b></span>
        </div>
        <GeometryTechnicalReport
          key={`appointment-report-${selectedAppointment.id}`}
          appointment={selectedAppointment}
          currentUser={currentUser}
          backLabel="Voltar aos laudos"
          onBack={() => setWorkspace(null)}
          onSave={(report: any) => onSaveAppointment(selectedAppointment.id, report)}
        />
      </div>
    );
  }

  if (selectedDraft) {
    const draftAppointment: Appt = {
      ...EMPTY_APPT,
      id: -Math.abs(selectedDraft.id),
      date: selectedDraft.createdAt.slice(0, 10),
      time: new Date(selectedDraft.createdAt).toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      client: selectedDraft.client,
      vehicle: selectedDraft.vehicle,
      plate: selectedDraft.plate,
      km: selectedDraft.km,
      status: "avaliou",
      appointmentServiceType: "alinhamento_3d",
      geometryReport: selectedDraft.report,
    };
    return (
      <div className="geometry-hub-workspace">
        <div className="geometry-link-context standalone">
          <span><small>ORÇAMENTO AVULSO</small><b>{selectedDraft.client}</b></span>
          <span><small>VEÍCULO</small><b>{selectedDraft.vehicle || "Não informado"}</b></span>
          <span><small>PLACA</small><b>{selectedDraft.plate || "Sem placa"}</b></span>
          <strong>Aguardando vínculo com atendimento</strong>
        </div>
        <GeometryTechnicalReport
          key={`draft-report-${selectedDraft.id}`}
          appointment={draftAppointment}
          currentUser={currentUser}
          backLabel="Voltar aos laudos"
          onBack={() => setWorkspace(null)}
          onSave={(report: any) => onSaveDraft(selectedDraft.id, report)}
        />
      </div>
    );
  }

  const createStandalone = async (event: any) => {
    event.preventDefault();
    if (creating) return;
    if (
      !standaloneForm.client.trim() &&
      !standaloneForm.vehicle.trim() &&
      !standaloneForm.plate.trim()
    ) {
      setHubMessage("Informe ao menos o cliente, o veículo ou a placa para identificar o laudo avulso.");
      return;
    }
    setCreating(true);
    setHubMessage("Salvando o novo laudo avulso...");
    try {
      const created = await onCreateDraft(standaloneForm);
      setStandaloneForm({ client: "", vehicle: "", plate: "", km: "" });
      setShowStandaloneForm(false);
      setHubMessage("");
      setWorkspace({ kind: "draft", id: created.id });
    } catch (error: any) {
      setHubMessage(error?.message || "Não foi possível criar o laudo avulso.");
    } finally {
      setCreating(false);
    }
  };

  const linkDraft = async (draft: StandaloneGeometryReport) => {
    const appointmentId = Number(linkTargets[draft.id]);
    if (!appointmentId) {
      setHubMessage("Selecione o veículo em andamento que receberá este laudo.");
      return;
    }
    setHubMessage("Vinculando o laudo ao atendimento...");
    try {
      const linked = await onLinkDraft(draft.id, appointmentId);
      setHubMessage("Laudo vinculado e confirmado no sistema compartilhado.");
      setWorkspace({ kind: "appointment", id: linked.id });
    } catch (error: any) {
      setHubMessage(error?.message || "Não foi possível vincular o laudo.");
    }
  };

  return (
    <section className="geometry-hub">
      <style>{`
        .geometry-hub{display:grid;gap:18px}.geometry-hub-intro{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:18px 20px;border:1px solid var(--line,#d8e0e8);border-left:6px solid #e31b23;border-radius:13px;background:var(--card,#fff)}.geometry-hub-intro h2{margin:0 0 4px;font-size:20px}.geometry-hub-intro p{margin:0;color:var(--muted,#667085)}.geometry-hub-intro button{border:0;border-radius:9px;padding:11px 14px;background:#111d2b;color:#fff;font-weight:900;cursor:pointer;white-space:nowrap}.geometry-hub-message{margin:0;padding:11px 14px;border:1px solid #9dc0f8;border-radius:9px;background:#edf5ff;color:#174c91;font-weight:800}.geometry-standalone-form{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;padding:16px;border:1px solid #c8d3df;border-radius:12px;background:var(--card,#fff)}.geometry-standalone-form h3{grid-column:1/-1;margin:0}.geometry-standalone-form label{display:grid;gap:5px;color:#475467;font-size:12px;font-weight:900}.geometry-standalone-form input{width:100%;box-sizing:border-box;border:1px solid #9fb0c3;border-radius:8px;padding:10px;background:var(--card,#fff);color:inherit}.geometry-standalone-form footer{display:flex;justify-content:flex-end;gap:8px;grid-column:1/-1}.geometry-standalone-form button,.geometry-hub-card button{border:1px solid #bac6d4;border-radius:8px;padding:9px 11px;background:#fff;font-weight:900;cursor:pointer}.geometry-standalone-form .primary,.geometry-hub-card .primary{border-color:#16864b;background:#16864b;color:#fff}.geometry-hub-section{display:grid;gap:10px}.geometry-hub-section>header{display:flex;align-items:flex-end;justify-content:space-between;gap:15px}.geometry-hub-section h2{margin:0;font-size:18px}.geometry-hub-section header span{color:#64748b;font-size:12px}.geometry-hub-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px}.geometry-hub-card{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;padding:14px;border:1px solid #d8e0e8;border-radius:11px;background:var(--card,#fff)}.geometry-hub-card>span{display:grid;gap:3px;min-width:0}.geometry-hub-card h3{margin:0;font-size:16px}.geometry-hub-card p{margin:0;color:#526274;font-size:13px}.geometry-hub-card small{color:#64748b}.geometry-hub-card .plate{color:#b3151d;font-weight:900;letter-spacing:.05em}.geometry-hub-card>aside{display:flex;flex-direction:column;align-items:flex-end;justify-content:center;gap:7px}.geometry-hub-card select{max-width:260px;border:1px solid #9fb0c3;border-radius:7px;padding:8px;background:var(--card,#fff);color:inherit}.geometry-hub-card .saved-badge,.geometry-hub-card .pending-badge,.geometry-hub-card .linked-badge{width:max-content;border-radius:999px;padding:4px 8px;font-size:10px;font-weight:900;text-transform:uppercase}.geometry-hub-card .saved-badge{background:#def7e8;color:#08723c}.geometry-hub-card .pending-badge{background:#fff2c7;color:#7a5200}.geometry-hub-card .linked-badge{background:#e8eef5;color:#334155}.geometry-hub-empty{margin:0;padding:20px;border:1px dashed #bec9d5;border-radius:10px;color:#64748b;text-align:center}.geometry-link-context{display:grid;grid-template-columns:1.2fr 1fr .6fr;gap:1px;margin:0 auto 12px;max-width:1180px;overflow:hidden;border:1px solid #c8d3df;border-radius:10px;background:#c8d3df}.geometry-link-context>span{display:grid;gap:3px;padding:10px 12px;background:#fff}.geometry-link-context small{color:#64748b;font-size:10px;font-weight:900}.geometry-link-context.standalone{grid-template-columns:1.2fr 1fr .6fr auto}.geometry-link-context>strong{display:grid;place-items:center;padding:10px 14px;background:#fff2c7;color:#7a5200;font-size:11px;text-align:center}.dark .geometry-hub-intro,.dark .geometry-standalone-form,.dark .geometry-hub-card,.dark .geometry-link-context>span{background:#172231}.dark .geometry-hub-intro button{background:#e31b23}@media(max-width:950px){.geometry-standalone-form{grid-template-columns:repeat(2,minmax(0,1fr))}.geometry-hub-grid{grid-template-columns:1fr}.geometry-link-context,.geometry-link-context.standalone{grid-template-columns:1fr 1fr}}@media(max-width:620px){.geometry-hub-intro{align-items:stretch;flex-direction:column}.geometry-standalone-form{grid-template-columns:1fr}.geometry-hub-card{grid-template-columns:1fr}.geometry-hub-card>aside{align-items:stretch}.geometry-hub-card select{max-width:none}.geometry-link-context,.geometry-link-context.standalone{grid-template-columns:1fr}}
      `}</style>
      <div className="geometry-hub-intro">
        <span>
          <h2>Importar laudo diretamente</h2>
          <p>Escolha um veículo que está na oficina ou crie um orçamento avulso para vincular depois.</p>
        </span>
        <button type="button" onClick={() => setShowStandaloneForm((current) => !current)}>
          {showStandaloneForm ? "Fechar cadastro avulso" : "+ Novo laudo avulso"}
        </button>
      </div>
      {hubMessage && <p className="geometry-hub-message">{hubMessage}</p>}
      {showStandaloneForm && (
        <form className="geometry-standalone-form" onSubmit={createStandalone}>
          <h3>Identificação do orçamento avulso</h3>
          <label>Cliente<input value={standaloneForm.client} onChange={(event) => setStandaloneForm({...standaloneForm,client:event.target.value})} placeholder="Pode preencher depois"/></label>
          <label>Veículo<input value={standaloneForm.vehicle} onChange={(event) => setStandaloneForm({...standaloneForm,vehicle:event.target.value})} placeholder="Modelo do veículo"/></label>
          <label>Placa<input value={standaloneForm.plate} onChange={(event) => setStandaloneForm({...standaloneForm,plate:event.target.value.toLocaleUpperCase("pt-BR")})} placeholder="ABC1D23"/></label>
          <label>KM<input value={standaloneForm.km} onChange={(event) => setStandaloneForm({...standaloneForm,km:event.target.value})} inputMode="numeric" placeholder="Quilometragem"/></label>
          <footer><button type="button" onClick={() => setShowStandaloneForm(false)}>Cancelar</button><button type="submit" className="primary" disabled={creating}>{creating ? "Criando..." : "Criar e importar laudo"}</button></footer>
        </form>
      )}
      <div className="geometry-hub-section">
        <header><h2>Veículos em andamento na oficina</h2><span>{inProgress.length} {inProgress.length === 1 ? "veículo" : "veículos"}</span></header>
        {inProgress.length === 0 ? <p className="geometry-hub-empty">Nenhum veículo está marcado como em andamento neste momento.</p> : (
          <div className="geometry-hub-grid">
            {inProgress.map((appointment) => (
              <article className="geometry-hub-card" key={appointment.id}>
                <span>
                  <h3>{appointment.client}</h3>
                  <p>{appointment.vehicle || "Veículo não informado"} · <b className="plate">{appointment.plate || "SEM PLACA"}</b></p>
                  <small>Entrada: {fmt(appointment.date)} · {appointment.time}</small>
                  <b className={appointment.geometryReport ? "saved-badge" : "pending-badge"}>{appointment.geometryReport ? "Laudo salvo" : "Aguardando laudo"}</b>
                </span>
                <aside><button type="button" className="primary" onClick={() => setWorkspace({kind:"appointment",id:appointment.id})}>{appointment.geometryReport ? "Abrir laudo" : "Importar laudo"}</button></aside>
              </article>
            ))}
          </div>
        )}
      </div>
      <div className="geometry-hub-section">
        <header><h2>Laudos avulsos</h2><span>{drafts.length} {drafts.length === 1 ? "laudo" : "laudos"}</span></header>
        {drafts.length === 0 ? <p className="geometry-hub-empty">Nenhum laudo avulso foi criado.</p> : (
          <div className="geometry-hub-grid">
            {(drafts as StandaloneGeometryReport[]).map((draft) => {
              const linkedAppointment = draft.linkedAppointmentId
                ? (appointments as Appt[]).find((item) => item.id === draft.linkedAppointmentId)
                : null;
              return (
                <article className="geometry-hub-card" key={draft.id}>
                  <span>
                    <h3>{draft.client}</h3>
                    <p>{draft.vehicle || "Veículo não informado"} · <b className="plate">{draft.plate || "SEM PLACA"}</b></p>
                    <small>Criado em {new Date(draft.createdAt).toLocaleString("pt-BR")}{draft.createdBy ? ` por ${draft.createdBy}` : ""}</small>
                    <b className={linkedAppointment ? "linked-badge" : draft.report ? "saved-badge" : "pending-badge"}>{linkedAppointment ? `Vinculado a ${linkedAppointment.client}` : draft.report ? "Pronto para vincular" : "Aguardando importação"}</b>
                  </span>
                  <aside>
                    <button type="button" onClick={() => setWorkspace(linkedAppointment ? {kind:"appointment",id:linkedAppointment.id} : {kind:"draft",id:draft.id})}>{linkedAppointment ? "Abrir atendimento vinculado" : draft.report ? "Abrir laudo" : "Importar laudo"}</button>
                    {!linkedAppointment && draft.report && (
                      <><select value={linkTargets[draft.id] || ""} onChange={(event) => setLinkTargets({...linkTargets,[draft.id]:event.target.value})}><option value="">Selecionar veículo para vincular</option>{inProgress.map((appointment) => <option key={appointment.id} value={appointment.id}>{appointment.client} · {appointment.vehicle} · {appointment.plate || "sem placa"}</option>)}</select><button type="button" className="primary" onClick={() => linkDraft(draft)}>Vincular ao atendimento</button></>
                    )}
                  </aside>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function AxleTechnicalIllustration({ title, leftCamber, rightCamber, leftToe, rightToe, rear = false }: any) {
  return (
    <div className="axle-illustration">
      <h3>{title}</h3>
      <div className="axle-label left"><b>{leftCamber || "--"}</b><span>CAMBER</span></div>
      <div className="axle-label right"><b>{rightCamber || "--"}</b><span>CAMBER</span></div>
      <svg viewBox="0 0 520 250" role="img" aria-label={`Representação técnica do ${title.toLowerCase()}`}>
        <defs><linearGradient id={rear ? "metalRear" : "metalFront"} x1="0" x2="1"><stop stopColor="#1c2430"/><stop offset=".5" stopColor="#68717b"/><stop offset="1" stopColor="#151b24"/></linearGradient><marker id={rear ? "arrowRear" : "arrowFront"} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z" fill="#079447"/></marker></defs>
        <path d="M105 160 L185 120 L260 132 L335 120 L415 160" fill="none" stroke="#28313c" strokeWidth="18" strokeLinecap="round"/>
        <path d="M180 120 L205 83 M340 120 L315 83" fill="none" stroke="#555f6a" strokeWidth="11"/>
        <path d="M205 84 l-10 -12 20 -12 -20 -12 20 -12 -12 -13 M315 84 l10 -12-20 -12 20 -12-20 -12 12 -13" fill="none" stroke="#222a33" strokeWidth="7"/>
        <rect x="80" y="65" width="58" height="142" rx="21" fill={`url(#${rear ? "metalRear" : "metalFront"})`} transform="rotate(-5 109 136)"/>
        <rect x="382" y="65" width="58" height="142" rx="21" fill={`url(#${rear ? "metalRear" : "metalFront"})`} transform="rotate(5 411 136)"/>
        <circle cx="260" cy="132" r="23" fill="#151b24" stroke="#78818c" strokeWidth="6"/>
        <path d="M83 221 H142 M378 221 H437" stroke="#079447" strokeWidth="6" markerEnd={`url(#${rear ? "arrowRear" : "arrowFront"})`}/>
        <path d="M142 232 H83 M437 232 H378" stroke="#079447" strokeWidth="6"/>
        <path d="M109 52 L102 215 M411 52 L418 215" stroke="#df171f" strokeWidth="3" strokeDasharray="7 5"/>
        <text x="260" y="185" textAnchor="middle" fontSize="18" fontWeight="800" fill="#111d2b">{rear ? "TRASEIRA" : "FRENTE"} DO VEÍCULO</text>
      </svg>
      <div className="axle-toe left"><b>{leftToe || "--"}</b><span>CONVERGÊNCIA</span></div>
      <div className="axle-toe right"><b>{rightToe || "--"}</b><span>CONVERGÊNCIA</span></div>
    </div>
  );
}

function GeometryTechnicalReport({ appointment, currentUser, onBack, onContinue, onSave, backLabel = "Voltar à proposta" }: any) {
  const storageKey = `geometry-report-${appointment.id ?? appointment.plate ?? appointment.name}`;
  const extraStorageKey = `${storageKey}-extra-fields`;
  const recommendedReviewKm = (() => {
    const digits = String(appointment.km ?? "").replace(/\D/g, "");
    const currentKm = Number(digits);
    return Number.isFinite(currentKm) && currentKm > 0
      ? (currentKm + 10000).toLocaleString("pt-BR")
      : "";
  })();
  const sixMonthsAfter = (raw: any) => {
    const value = String(raw ?? "").trim();
    const br = value.match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);
    const iso = value.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    const day = Number(br?.[1] ?? iso?.[3]);
    const month = Number(br?.[2] ?? iso?.[2]);
    const year = Number(br?.[3] ?? iso?.[1]);
    if (!day || !month || !year) return "";
    const targetMonth = month - 1 + 6;
    const targetYear = year + Math.floor(targetMonth / 12);
    const normalizedMonth = targetMonth % 12;
    const lastDay = new Date(targetYear, normalizedMonth + 1, 0).getDate();
    return new Date(targetYear, normalizedMonth, Math.min(day, lastDay)).toLocaleDateString("pt-BR");
  };
  const withRecommendedReview = (saved: any) => {
    const current = saved || {};
    const reviewDate = current.nextReviewDate || sixMonthsAfter(current.reportDate || appointment.date);
    return {
      ...current,
      nextReviewKm: current.nextReviewKm || recommendedReviewKm,
      nextReviewDate: reviewDate,
      nextReviewDateAuto: current.nextReviewDateAuto ?? !current.nextReviewDate,
    };
  };
  const normalizeGeometryValues = (stored: any) => {
    if (!stored || typeof stored !== "object") return {};
    const rows = Object.values(stored) as any[];
    if (rows.some((row) => row?.beforeLeft !== undefined || row?.afterLeft !== undefined)) return stored;
    const migrated: any = {};
    const oldToNew: Record<number, number> = { 0: 0, 1: 1, 2: 2, 3: 4, 4: 5, 5: 7, 6: 8, 7: 9, 8: 10 };
    Object.entries(oldToNew).forEach(([oldIndex, newIndex]) => {
      const row: any = stored[Number(oldIndex)];
      if (!row) return;
      migrated[newIndex] = {
        min: row.min ?? "",
        max: row.max ?? "",
        beforeLeft: "",
        beforeRight: "",
        afterLeft: row.left ?? "",
        afterRight: row.right ?? "",
      };
    });
    return migrated;
  };
  const [sourcePdf, setSourcePdf] = useState("");
  const [sourceIsImage, setSourceIsImage] = useState(false);
  const [sourceName, setSourceName] = useState(appointment.geometryReport?.sourceName || "");
  const [technician, setTechnician] = useState(appointment.geometryReport?.technician || "");
  const [notes, setNotes] = useState(appointment.geometryReport?.notes || "Realizado alinhamento conforme especificação do fabricante.");
  const [readingPdf, setReadingPdf] = useState(false);
  const [savingGeometry, setSavingGeometry] = useState(false);
  const [readMessage, setReadMessage] = useState("");
  const [pendingValues, setPendingValues] = useState<any>(null);
  const [measureEditing, setMeasureEditing] = useState(false);
  const [adminUnlockOpen, setAdminUnlockOpen] = useState(false);
  const [adminPassword, setAdminPassword] = useState("");
  const [adminUnlockError, setAdminUnlockError] = useState("");
  const [checkingAdmin, setCheckingAdmin] = useState(false);
  const [values, setValues] = useState<any>(() => {
    if (appointment.geometryReport?.values) return normalizeGeometryValues(appointment.geometryReport.values);
    if (typeof window === "undefined") return {};
    try { return normalizeGeometryValues(JSON.parse(localStorage.getItem(storageKey) || "{}")); } catch { return {}; }
  });
  const [extraFields, setExtraFields] = useState<any>(() => {
    if (appointment.geometryReport?.extraFields) return withRecommendedReview(appointment.geometryReport.extraFields);
    if (typeof window === "undefined") return withRecommendedReview({});
    try { return withRecommendedReview(JSON.parse(localStorage.getItem(extraStorageKey) || "{}")); } catch { return withRecommendedReview({}); }
  });
  useEffect(() => {
    localStorage.setItem(storageKey, JSON.stringify(values));
  }, [storageKey, values]);
  useEffect(() => {
    localStorage.setItem(extraStorageKey, JSON.stringify(extraFields));
  }, [extraStorageKey, extraFields]);
  useEffect(() => () => { if (sourcePdf) URL.revokeObjectURL(sourcePdf); }, [sourcePdf]);
  const numberOf = (value: any) => {
    const raw = String(value ?? "").trim().replace(",", ".");
    const angle = raw.match(/([+-]?\d+)[°º]\s*(\d+)?/);
    if (angle) {
      const negative = angle[1].startsWith("-");
      const decimal = Math.abs(Number(angle[1])) + Number(angle[2] || 0) / 60;
      return negative ? -decimal : decimal;
    }
    const normalized = raw.replace(/[^0-9+-.]/g, "");
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? parsed : null;
  };
  const stateOf = (value: any, min: any, max: any) => {
    const current = numberOf(value), low = numberOf(min), high = numberOf(max);
    if (current === null || low === null || high === null) return "pending";
    return current >= low && current <= high ? "ok" : "bad";
  };
  const clampAngle = (value: any, scale = 6) => {
    const parsed = numberOf(value);
    return parsed === null ? 0 : Math.max(-14, Math.min(14, parsed * scale));
  };
  const guideColor = (field: number, value: any) => {
    const row = values[field] || {};
    return stateOf(
      value,
      row.min ?? GEOMETRY_FIELDS[field][1],
      row.max ?? GEOMETRY_FIELDS[field][2],
    ) === "ok" ? "#079447" : "#df171f";
  };
  const beforeLeftOf = (row: any) => row?.beforeLeft ?? "";
  const beforeRightOf = (row: any) => row?.beforeRight ?? "";
  const afterLeftOf = (row: any) => row?.afterLeft ?? row?.left ?? "";
  const afterRightOf = (row: any) => row?.afterRight ?? row?.right ?? "";
  const updateValue = (index: number, field: string, value: string) =>
    setValues((current: any) => ({ ...current, [index]: { ...(current[index] || {}), [field]: value } }));
  const updateExtra = (field: string, value: string) =>
    setExtraFields((current: any) => {
      const recalculatedDate = field === "reportDate" ? sixMonthsAfter(value) : "";
      return {
        ...current,
        [field]: value,
        ...(field === "nextReviewDate" ? { nextReviewDateAuto: false } : {}),
        ...(
          recalculatedDate && current.nextReviewDateAuto !== false
            ? { nextReviewDate: recalculatedDate, nextReviewDateAuto: true }
            : {}
        ),
      };
    });
  const formatAngle = (raw: string) => {
    const cleaned = raw.replace(/\s/g, "").replace(/[oO]/g, "°").replace(",", ".");
    const match = cleaned.match(/([+-]?\d+)[°º](?:(\d+)[\'’′\"”″])?/);
    if (!match) return cleaned;
    const sign = match[1].startsWith("-") ? "-" : "";
    const degrees = String(Math.abs(Number(match[1])));
    const minutes = String(Number(match[2] || 0)).padStart(2, "0");
    return `${sign}${degrees}°${minutes}'`;
  };
  const findGeometryLine = (text: string, pattern: RegExp) =>
    text.split(/\r?\n/).find((line) => pattern.test(line.normalize("NFD").replace(/[\u0300-\u036f]/g, ""))) || "";
  const readGeometryText = (text: string) => {
    const definitions: Array<[number, RegExp, boolean]> = [
      [0, /camber dianteir|cambagem dianteir/i, false],
      [1, /caster/i, false],
      [2, /converg.ncia dianteira(?! total)/i, false],
      [3, /converg.ncia total dianteir/i, false],
      [4, /\bkpi\b|sai/i, false],
      [5, /angulo de inclusao/i, false],
      [6, /set[\s-]*back dianteir|recuo dianteir/i, true],
      [7, /camber traseir|cambagem traseir/i, false],
      [8, /converg.ncia traseira(?! total)/i, false],
      [9, /converg.ncia total traseir/i, false],
      [10, /angulo de (impulsao|empurrao)/i, true],
      [11, /set[\s-]*back traseir|recuo traseir/i, true],
    ];
    const next: any = {};
    let recognized = 0;
    const angleValues = (line: string) =>
      line.match(/[+-]?\d+\s*[°ºoO]\s*\d*[\'’′\"”″]?/g) || [];
    const applyRow = (index: number, angles: string[], single = false) => {
      if (!single && angles.length >= 6) {
        // Ordem visual da tabela do alinhador: esquerda (antes/depois),
        // especificação (mín./máx.) e direita (antes/depois). A extração do
        // PDF preserva esta ordem horizontal, portanto não se pode assumir
        // que as especificações venham antes das medidas.
        next[index] = {
          ...(values[index] || {}),
          beforeLeft: formatAngle(angles[0]),
          afterLeft: formatAngle(angles[1]),
          min: formatAngle(angles[2]),
          max: formatAngle(angles[3]),
          beforeRight: formatAngle(angles[4]),
          afterRight: formatAngle(angles[5]),
        };
        recognized += 4;
        return true;
      }
      if (single && angles.length >= 4) {
        next[index] = {
          ...(values[index] || {}),
          min: formatAngle(angles[0]),
          max: formatAngle(angles[1]),
          beforeLeft: formatAngle(angles[2]),
          beforeRight: "",
          afterLeft: formatAngle(angles[3]),
          afterRight: "",
        };
        recognized += 2;
        return true;
      }
      if (single && angles.length >= 2) {
        next[index] = {
          ...(values[index] || {}),
          beforeLeft: formatAngle(angles[0]),
          beforeRight: "",
          afterLeft: formatAngle(angles[1]),
          afterRight: "",
        };
        recognized += 2;
        return true;
      }
      if (!single && angles.length >= 4) {
        // Em alguns PDFs/imagens o OCR não lê a especificação do meio e
        // devolve somente as quatro medidas. Elas continuam na ordem por
        // lado: antes E., após E., antes D., após D.
        next[index] = {
          ...(values[index] || {}),
          beforeLeft: formatAngle(angles[0]),
          afterLeft: formatAngle(angles[1]),
          beforeRight: formatAngle(angles[2]),
          afterRight: formatAngle(angles[3]),
        };
        recognized += 2;
        return true;
      }
      return false;
    };
    definitions.forEach(([index, pattern, single]) => {
      const line = findGeometryLine(text, pattern);
      const angles = angleValues(line);
      if (!single && angles.length >= 6) {
        applyRow(index, angles, single);
      } else applyRow(index, angles, single);
    });
    // Fotos do alinhador geralmente trazem os títulos apenas como "Camber",
    // "Convergência" etc. Esta segunda leitura usa as seções dianteira/traseira.
    const plain = text
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\r/g, "")
      .split("\n")
      .map((line) => line.replace(/\s+/g, " ").trim())
      .filter(Boolean);
    const frontAt = plain.findIndex((line) => /roda\s*dianteir|eixo\s*dianteir/i.test(line));
    const rearAt = plain.findIndex((line) => /roda\s*traseir|eixo\s*traseir/i.test(line));
    const frontLines = frontAt >= 0 ? plain.slice(frontAt, rearAt >= 0 ? rearAt : undefined) : [];
    const rearLines = rearAt >= 0 ? plain.slice(rearAt) : [];
    const readSection = (lines: string[], rows: Array<[number, RegExp, boolean]>) => {
      rows.forEach(([index, matcher, single]) => {
        if (next[index]) return;
        const line = lines.find((candidate) => matcher.test(candidate));
        if (line) applyRow(index, angleValues(line), single);
      });
    };
    readSection(frontLines, [
      [3, /converg.*total/i, false],
      [2, /converg/i, false],
      [0, /camber|cambagem/i, false],
      [1, /caster/i, false],
      [4, /\bkpi\b/i, false],
      [5, /inclus/i, false],
      [6, /set[\s-]*back|recuo/i, true],
    ]);
    readSection(rearLines, [
      [9, /converg.*total/i, false],
      [8, /converg/i, false],
      [7, /camber|cambagem/i, false],
      [11, /set[\s-]*back|recuo/i, true],
      [10, /impuls|empurr/i, true],
    ]);
    // Alguns alinhadores escrevem somente "Setback"/"Set-back", sem dizer
    // dianteira ou traseira. Quando isso acontece fora de uma seção legível,
    // a primeira ocorrência pertence ao eixo dianteiro e a segunda ao traseiro.
    const genericSetbacks = plain.filter((line) => /set[\s-]*back|recuo/i.test(line));
    if (!next[6] && genericSetbacks[0]) applyRow(6, angleValues(genericSetbacks[0]), true);
    if (!next[11] && genericSetbacks[1]) applyRow(11, angleValues(genericSetbacks[1]), true);
    return { next, recognized };
  };
  const readGeometryPdfTable = (items: any[]) => {
    // Neste modelo de relatório os números não devem ser lidos como uma frase:
    // a posição horizontal define a coluna (intervalo, E. antes/depois,
    // D. antes/depois). Preservar essas coordenadas elimina a troca de lados.
    const rows: Array<{ y: number; parts: Array<{ x: number; text: string }> }> = [];
    (items || []).forEach((item: any) => {
      const text = String(item.str || "").trim();
      if (!text) return;
      const x = Number(item.transform?.[4] || 0);
      const y = Number(item.transform?.[5] || 0);
      let row = rows.find((candidate) => Math.abs(candidate.y - y) < 2.5);
      if (!row) { row = { y, parts: [] }; rows.push(row); }
      row.parts.push({ x, text });
    });
    const normalized = (value: string) => value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    const coordinateAngles = (value: string) =>
      value.match(/[+-]?\d+\s*[°ºoO]\s*\d*[\'’′\"”″]?/g) || [];
    const angleAt = (parts: Array<{ x: number; text: string }>, start: number, end = Infinity) => {
      const source = parts.find((part) => part.x >= start && part.x < end && coordinateAngles(part.text).length);
      return source ? formatAngle(coordinateAngles(source.text)[0]) : "";
    };
    const next: any = {};
    let recognized = 0;
    let convergenceCount = 0;
    let camberCount = 0;
    let setbackCount = 0;
    let pendingKpiRow: Array<{ x: number; text: string }> | null = null;
    const setRow = (index: number, parts: Array<{ x: number; text: string }>, single: boolean) => {
      // O intervalo de especificação ocupa a parte esquerda da tabela. Lê os
      // dois ângulos deste intervalo juntos, sem depender de como o PDF
      // separou visualmente o "To" entre mínimo e máximo.
      const rangeAngles = parts
        .filter((part) => part.x >= 105 && part.x < 300)
        .flatMap((part) => coordinateAngles(part.text));
      const min = rangeAngles[0] ? formatAngle(rangeAngles[0]) : "";
      const max = rangeAngles[1] ? formatAngle(rangeAngles[1]) : "";
      const beforeLeft = angleAt(parts, 300, 380);
      const afterLeft = angleAt(parts, 380, 455);
      const beforeRight = angleAt(parts, 455, 525);
      const afterRight = angleAt(parts, 525);
      if (single) {
        // Linhas sem lado (totais, setback e impulso) usam a coluna de após
        // logo à direita da medida inicial, não a última coluna da tabela.
        const afterSingle = beforeRight || afterRight;
        if (!beforeLeft && !afterSingle) return;
        next[index] = { ...(values[index] || {}), min, max, beforeLeft, beforeRight: "", afterLeft: afterSingle, afterRight: "" };
        recognized += Number(!!beforeLeft) + Number(!!afterSingle);
        return;
      }
      if (!beforeLeft && !afterLeft && !beforeRight && !afterRight) return;
      next[index] = { ...(values[index] || {}), min, max, beforeLeft, beforeRight, afterLeft, afterRight };
      recognized += [beforeLeft, afterLeft, beforeRight, afterRight].filter(Boolean).length;
    };
    rows.sort((a, b) => b.y - a.y).forEach((row) => {
      const parts = row.parts.sort((a, b) => a.x - b.x);
      const label = normalized(parts.filter((part) => part.x < 105).map((part) => part.text).join(" "));
      if (/converg/.test(label)) setRow(convergenceCount++ < 2 ? convergenceCount - 1 + 2 : convergenceCount - 1 + 6, parts, convergenceCount === 2 || convergenceCount === 4);
      else if (/camber|cambagem/.test(label)) setRow(camberCount++ ? 7 : 0, parts, false);
      else if (/caster/.test(label)) setRow(1, parts, false);
      else if (/kpi|sai/.test(label)) setRow(4, parts, false);
      else if (/inclus/.test(label)) setRow(5, parts, false);
      else if (/set[\s-]*back|recuo/.test(label)) setRow(setbackCount++ ? 11 : 6, parts, true);
      else if (/impuls|empurr/.test(label)) setRow(10, parts, true);
      else if (!pendingKpiRow && parts.filter((part) => coordinateAngles(part.text).length).length >= 6) pendingKpiRow = parts;
    });
    if (!next[4] && pendingKpiRow) setRow(4, pendingKpiRow, false);
    return { next, recognized };
  };
  const readGeometryMetadata = (text: string) => {
    const normalized = text.replace(/\u00a0/g, " ");
    const normalizedWithoutAccents = (value: string) => value
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    const extractComments = () => {
      const lines = normalized
        .split(/\r?\n/)
        .map((line) => line.replace(/\s+/g, " ").trim());
      const collected: string[] = [];
      let readingComments = false;

      for (const originalLine of lines) {
        const searchableLine = normalizedWithoutAccents(originalLine);
        if (!readingComments) {
          const heading = searchableLine.match(/\bcoment(?:ario|arios)\b\s*:?[\s-]*/i);
          if (!heading) continue;
          readingComments = true;
          const sameLine = originalLine.slice(heading.index! + heading[0].length).trim();
          if (sameLine) collected.push(sameLine);
          continue;
        }

        if (!originalLine || /^[-_]{3,}$/.test(originalLine)) continue;
        if (/^(oficina|telefone|relatorio\s+do\s+alinhador)\b\s*:?/i.test(searchableLine)) break;
        collected.push(originalLine);
        if (collected.length >= 8) break;
      }

      return collected
        .join("\n")
        .replace(/\s+(oficina|telefone)\s*:.*$/i, "")
        .trim();
    };
    const rimMatch = normalized.match(/(?:tamanho\s+do\s+aro|\baro\b)\s*[:\-]?\s*(\d{1,2}(?:[.,]\d)?)/i);
    const dateMatch = normalized.match(/\bData\s+(\d{1,2}\/\d{1,2}\/\d{4})/i);
    const timeMatch = normalized.match(/\bHora\s+(\d{1,2}:\d{2}(?::\d{2})?)/i);
    const comments = extractComments();
    return {
      ...(rimMatch ? { rim: rimMatch[1].replace(",", ".") } : {}),
      ...(dateMatch ? { reportDate: dateMatch[1] } : {}),
      ...(timeMatch ? { reportTime: timeMatch[1] } : {}),
      ...(comments ? { importedComments: comments } : {}),
    };
  };
  const applyGeometryMetadata = (metadata: any) => {
    if (!metadata || !Object.keys(metadata).length) return;
    const { importedComments, ...reportMetadata } = metadata;
    if (importedComments) setNotes(importedComments);
    setExtraFields((current: any) => {
      const importedReviewDate = sixMonthsAfter(reportMetadata.reportDate);
      return {
        ...current,
        ...reportMetadata,
        ...(
          importedReviewDate && (!current.nextReviewDate || current.nextReviewDateAuto !== false)
            ? { nextReviewDate: importedReviewDate, nextReviewDateAuto: true }
            : {}
        ),
      };
    });
  };
  const scanPdf = async (file: File) => {
    setReadingPdf(true);
    setReadMessage("Preparando a página do laudo...");
    try {
      const pdfjs: any = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      const pdf = await pdfjs.getDocument({ data: await file.arrayBuffer() }).promise;
      const page = await pdf.getPage(1);
      const textContent = await page.getTextContent();
      const textRows: Array<{ y: number; parts: Array<{ x: number; text: string }> }> = [];
      (textContent.items || []).forEach((item: any) => {
        const text = String(item.str || "").trim();
        if (!text) return;
        const x = Number(item.transform?.[4] || 0);
        const y = Number(item.transform?.[5] || 0);
        let row = textRows.find((candidate) => Math.abs(candidate.y - y) < 2.5);
        if (!row) { row = { y, parts: [] }; textRows.push(row); }
        row.parts.push({ x, text });
      });
      const embeddedText = textRows
        .sort((a, b) => b.y - a.y)
        .map((row) => row.parts.sort((a, b) => a.x - b.x).map((part) => part.text).join(" "))
        .join("\n");
      const positionedReading = readGeometryPdfTable(textContent.items || []);
      // Em PDFs nativos, a leitura por coordenadas é a fonte confiável; a
      // leitura por texto corrido continua apenas como alternativa para PDFs
      // cuja tabela não mantenha a estrutura esperada.
      const embeddedReading = positionedReading.recognized >= 4
        ? positionedReading
        : readGeometryText(embeddedText);
      if (embeddedReading.recognized >= 4) {
        const metadata = readGeometryMetadata(embeddedText);
        applyGeometryMetadata(metadata);
        setPendingValues(embeddedReading.next);
        setReadMessage(`${embeddedReading.recognized} medidas reconhecidas diretamente do PDF. Confira a tela de confirmação antes de importar.`);
        return;
      }
      const viewport = page.getViewport({ scale: 2.4 });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Não foi possível preparar a imagem do PDF.");
      await page.render({ canvasContext: context, viewport }).promise;
      setReadMessage("Lendo textos e medidas do alinhador...");
      const { createWorker }: any = await import("tesseract.js");
      const worker = await createWorker("por");
      const result = await worker.recognize(canvas);
      await worker.terminate();
      const { next, recognized } = readGeometryText(result.data.text || "");
      const metadata = readGeometryMetadata(result.data.text || "");
      applyGeometryMetadata(metadata);
      setPendingValues(recognized ? next : null);
      setReadMessage(
        recognized
          ? `${recognized} medidas reconhecidas. Confira a tela de confirmação antes de importar.`
          : "O PDF foi importado, mas as medidas não foram reconhecidas com segurança. Preencha ou corrija os campos abaixo.",
      );
    } catch (error: any) {
      setReadMessage(`Não foi possível concluir a leitura automática: ${error?.message || "erro desconhecido"}. Confira as medidas manualmente.`);
    } finally {
      setReadingPdf(false);
    }
  };
  const importPdf = async (event: any) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (sourcePdf) URL.revokeObjectURL(sourcePdf);
    setSourceIsImage(false);
    setSourcePdf(URL.createObjectURL(file));
    setSourceName(file.name);
    await scanPdf(file);
  };
  const scanImage = async (file: File) => {
    setReadingPdf(true);
    setReadMessage("Melhorando a imagem e lendo textos e medidas do alinhador...");
    try {
      const imageUrl = URL.createObjectURL(file);
      const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        // Usa o elemento nativo: "Image" já é usado pelo componente do Next.
        const element = document.createElement("img");
        element.onload = () => resolve(element);
        element.onerror = () => reject(new Error("Não foi possível abrir a imagem."));
        element.src = imageUrl;
      });
      const scale = Math.min(4, Math.max(2, 2600 / Math.max(image.naturalWidth, 1)));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(image.naturalWidth * scale);
      canvas.height = Math.round(image.naturalHeight * scale);
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) throw new Error("Não foi possível preparar a imagem para leitura.");
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      for (let index = 0; index < pixels.data.length; index += 4) {
        const gray = pixels.data[index] * 0.299 + pixels.data[index + 1] * 0.587 + pixels.data[index + 2] * 0.114;
        const contrast = Math.max(0, Math.min(255, (gray - 128) * 1.65 + 128));
        pixels.data[index] = contrast;
        pixels.data[index + 1] = contrast;
        pixels.data[index + 2] = contrast;
      }
      context.putImageData(pixels, 0, 0);
      const { createWorker }: any = await import("tesseract.js");
      const worker = await createWorker("por");
      const result = await worker.recognize(canvas);
      URL.revokeObjectURL(imageUrl);
      const text = result.data.text || "";
      let { next, recognized } = readGeometryText(text);
      // Segunda passagem: lê cada faixa de números da tabela. Em fotos como a
      // enviada, os traços da grade fazem o OCR perder os rótulos das linhas.
      if (recognized < 8 && image.naturalWidth / image.naturalHeight > 1.25) {
        await worker.setParameters({ tessedit_pageseg_mode: "7" });
        const rowDefinitions: Array<[string, number]> = [
          ["Convergência", 0.239], ["Convergência total", 0.296],
          ["Camber", 0.352], ["Caster", 0.408], ["KPI", 0.465],
          ["Ângulo de inclusão", 0.522], ["Setback", 0.578],
          ["__traseira__", 0.665], ["Convergência", 0.752],
          ["Camber", 0.808], ["Setback", 0.864], ["Ângulo de impulsão", 0.920],
        ];
        let syntheticText = "Roda dianteira\n";
        for (const [label, middle] of rowDefinitions) {
          if (label === "__traseira__") {
            syntheticText += "\nRoda traseira\n";
            continue;
          }
          const crop = document.createElement("canvas");
          crop.width = Math.round(canvas.width * 0.74);
          crop.height = Math.round(canvas.height * 0.064);
          const cropContext = crop.getContext("2d");
          if (!cropContext) continue;
          const sourceX = Math.round(canvas.width * 0.255);
          const sourceY = Math.max(0, Math.round(canvas.height * (middle - 0.032)));
          const sourceWidth = canvas.width - sourceX;
          const sourceHeight = Math.min(Math.round(canvas.height * 0.064), canvas.height - sourceY);
          cropContext.drawImage(canvas, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, crop.width, crop.height);
          const rowResult = await worker.recognize(crop);
          syntheticText += `${label} ${rowResult.data.text || ""}\n`;
        }
        const croppedReading = readGeometryText(syntheticText);
        if (croppedReading.recognized > recognized) {
          next = croppedReading.next;
          recognized = croppedReading.recognized;
        }
      }
      await worker.terminate();
      applyGeometryMetadata(readGeometryMetadata(text));
      setPendingValues(recognized ? next : null);
      setReadMessage(
        recognized
          ? `${recognized} medidas reconhecidas na imagem. Confira a tela de confirmação antes de importar.`
          : "A imagem foi carregada, mas as medidas não foram reconhecidas com segurança. Confira ou preencha os campos manualmente.",
      );
    } catch (error: any) {
      setReadMessage(`Não foi possível concluir a leitura da imagem: ${error?.message || "erro desconhecido"}. Confira as medidas manualmente.`);
    } finally {
      setReadingPdf(false);
    }
  };
  const importGeometryFile = async (event: any) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (sourcePdf) URL.revokeObjectURL(sourcePdf);
    const isImage = file.type.startsWith("image/");
    setSourceIsImage(isImage);
    setSourcePdf(URL.createObjectURL(file));
    setSourceName(file.name);
    if (isImage) await scanImage(file);
    else await scanPdf(file);
  };
  const printGeometry = () => {
    const report = document.querySelector(".geometry-template-sheet") as HTMLElement | null;
    if (!report) { setReadMessage("Não foi possível localizar o laudo para impressão."); return; }
    const printWindow = window.open("", "_blank", "width=980,height=1080");
    if (!printWindow) {
      setReadMessage("O navegador bloqueou a janela de impressão. Permita pop-ups para este site e clique novamente.");
      return;
    }
    const copy = report.cloneNode(true) as HTMLElement;
    const originalFields = report.querySelectorAll("input, textarea");
    const copiedFields = copy.querySelectorAll("input, textarea");
    originalFields.forEach((field: any, index) => {
      const copied: any = copiedFields[index];
      if (!copied) return;
      if (copied.tagName === "TEXTAREA") copied.textContent = field.value;
      else copied.setAttribute("value", field.value);
    });
    const styles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
      .map((node) => node.outerHTML)
      .join("\n");
    printWindow.document.open();
    printWindow.document.write(`<!doctype html><html><head><meta charset="utf-8"><base href="${window.location.origin}/"><title>Laudo de geometria - ${appointment.client || appointment.name || "Cliente"}</title>${styles}<style>html,body{margin:0!important;padding:0!important;background:#fff!important}.geometry-template-sheet{display:block!important;width:210mm!important;max-width:none!important;height:297mm!important;min-height:297mm!important;margin:0!important;padding:5mm!important;box-shadow:none!important;overflow:hidden!important;-webkit-print-color-adjust:exact!important;print-color-adjust:exact!important}.geometry-template-sheet input,.geometry-template-sheet textarea{outline:0!important}@page{size:A4 portrait;margin:0}</style></head><body>${copy.outerHTML}</body></html>`);
    printWindow.document.close();
    let opened = false;
    const openDialog = () => {
      if (opened) return;
      opened = true;
      printWindow.focus();
      printWindow.print();
    };
    printWindow.addEventListener("load", () => window.setTimeout(openDialog, 250), { once: true });
    window.setTimeout(openDialog, 700);
    setReadMessage("A impressão foi aberta em uma nova janela. Escolha a impressora ou Salvar como PDF.");
  };
  const saveGeometry = async () => {
    if (savingGeometry) return false;
    if (!technician.trim()) {
      setReadMessage("Preencha o nome do técnico alinhador antes de salvar o laudo.");
      document.querySelector<HTMLInputElement>(".data-tech input")?.focus();
      return false;
    }
    setSavingGeometry(true);
    setReadMessage("Salvando o laudo no sistema compartilhado...");
    try {
      if (!onSave) throw new Error("Não foi possível acessar o salvamento compartilhado.");
      await onSave({ schemaVersion: 4, values, technician, notes, sourceName, extraFields });
      setReadMessage("Laudo salvo e confirmado no sistema. Ele já pode ser aberto em outro computador.");
      return true;
    } catch (error: any) {
      setReadMessage(error?.message || "Não foi possível confirmar o salvamento do laudo.");
      return false;
    } finally {
      setSavingGeometry(false);
    }
  };
  const openMeasureUnlock = () => {
    if (measureEditing) {
      setMeasureEditing(false);
      setReadMessage("Quadro de medidas bloqueado novamente.");
      return;
    }
    setAdminUnlockError("");
    setAdminPassword("");
    setAdminUnlockOpen(true);
  };
  const unlockMeasureEditing = (event: any) => {
    event.preventDefault();
    if (checkingAdmin) return;
    setCheckingAdmin(true);
    setAdminUnlockError("");
    if (adminPassword !== "3010") {
      setAdminUnlockError("Senha de edição incorreta.");
      setCheckingAdmin(false);
      return;
    }
    setMeasureEditing(true);
    setAdminUnlockOpen(false);
    setAdminPassword("");
    setCheckingAdmin(false);
    setReadMessage("Edição das medidas liberada. Revise os valores e salve o laudo ao concluir.");
  };
  const renderMeasureRow = ([label, defaultMin, defaultMax, single]: any, index: number) => {
    const row = values[index] || {};
    const min = row.min ?? defaultMin;
    const max = row.max ?? defaultMax;
    if (single) return <div className="a4-measure-row single" key={label}>
      <b>{label}</b>
      <input readOnly={!measureEditing} className={stateOf(beforeLeftOf(row),min,max)} value={beforeLeftOf(row)} onChange={(e)=>updateValue(index,"beforeLeft",e.target.value)}/>
      <span><input readOnly={!measureEditing} value={min} onChange={(e)=>updateValue(index,"min",e.target.value)}/> a <input readOnly={!measureEditing} value={max} onChange={(e)=>updateValue(index,"max",e.target.value)}/></span>
      <input readOnly={!measureEditing} className={stateOf(afterLeftOf(row),min,max)} value={afterLeftOf(row)} onChange={(e)=>updateValue(index,"afterLeft",e.target.value)}/>
    </div>;
    return <div className="a4-measure-row" key={label}>
      <b>{label}</b>
      <input readOnly={!measureEditing} className={stateOf(beforeLeftOf(row),min,max)} value={beforeLeftOf(row)} onChange={(e)=>updateValue(index,"beforeLeft",e.target.value)}/>
      <input readOnly={!measureEditing} className={stateOf(beforeRightOf(row),min,max)} value={beforeRightOf(row)} onChange={(e)=>updateValue(index,"beforeRight",e.target.value)}/>
      <span><input readOnly={!measureEditing} value={min} onChange={(e)=>updateValue(index,"min",e.target.value)}/> a <input readOnly={!measureEditing} value={max} onChange={(e)=>updateValue(index,"max",e.target.value)}/></span>
      <input readOnly={!measureEditing} className={stateOf(afterLeftOf(row),min,max)} value={afterLeftOf(row)} onChange={(e)=>updateValue(index,"afterLeft",e.target.value)}/>
      <input readOnly={!measureEditing} className={stateOf(afterRightOf(row),min,max)} value={afterRightOf(row)} onChange={(e)=>updateValue(index,"afterRight",e.target.value)}/>
    </div>;
  };
  const measureHead = <div className="a4-measure-head">
    <b className="measure-parameter-head">PARÂMETRO<button type="button" className={`measure-edit-button no-print ${measureEditing ? "unlocked" : ""}`} onClick={openMeasureUnlock} title={measureEditing ? "Bloquear edição das medidas" : "Alterar medidas com senha administrativa"} aria-label={measureEditing ? "Bloquear edição das medidas" : "Alterar medidas com senha administrativa"}>{measureEditing ? "🔒" : "✎"}</button></b>
    <span><strong>ANTES DO AJUSTE</strong><i>ESQ.</i><i>DIR.</i></span>
    <b>ESPECIFICAÇÃO</b>
    <span><strong>APÓS O AJUSTE</strong><i>ESQ.</i><i>DIR.</i></span>
  </div>;
  return (
    <div className="geometry-report-page">
      <div className="geometry-toolbar">
        <span className="geometry-version">Laudo A4 V27</span>
        <button type="button" onClick={onBack}>← {backLabel}</button>
        <label className={`pdf-upload ${readingPdf ? "disabled" : ""}`}>{readingPdf ? "Lendo laudo..." : "Importar PDF ou imagem do alinhador"}<input type="file" accept="application/pdf,image/png,image/jpeg,image/webp" onChange={importGeometryFile} disabled={readingPdf}/></label>
        <button type="button" onClick={saveGeometry} disabled={savingGeometry}>{savingGeometry ? "Salvando..." : "Salvar laudo"}</button>
        <button type="button" className="primary print-geometry-button" onClick={printGeometry}>Imprimir / compartilhar PDF</button>
        {onContinue && <button type="button" className="primary" disabled={savingGeometry} onClick={async () => { if (await saveGeometry()) onContinue(); }}>Ir para conferência →</button>}
      </div>
      <details className="geometry-extra-editor" open>
        <summary>Editar dados complementares do laudo</summary>
        <div className="geometry-extra-grid">
          <label className="geometry-technician-required">Técnico alinhador (obrigatório)<input required value={technician} onChange={(e)=>setTechnician(e.target.value)} placeholder="Preencha quem realizou o alinhamento"/></label>
          <label>Aro<input value={extraFields.rim || ""} onChange={(e)=>updateExtra("rim",e.target.value)} placeholder="Ex.: 16"/></label>
          <label>Data do laudo importado<input value={extraFields.reportDate || ""} onChange={(e)=>updateExtra("reportDate",e.target.value)} placeholder="dd/mm/aaaa"/></label>
          <label>Horário do laudo importado<input value={extraFields.reportTime || ""} onChange={(e)=>updateExtra("reportTime",e.target.value)} placeholder="hh:mm:ss"/></label>
          <label>Pneu dianteiro esquerdo<input value={extraFields.tireFrontLeft || ""} onChange={(e)=>updateExtra("tireFrontLeft",e.target.value)}/></label>
          <label>Pneu dianteiro direito<input value={extraFields.tireFrontRight || ""} onChange={(e)=>updateExtra("tireFrontRight",e.target.value)}/></label>
          <label>Pneu traseiro esquerdo<input value={extraFields.tireRearLeft || ""} onChange={(e)=>updateExtra("tireRearLeft",e.target.value)}/></label>
          <label>Pneu traseiro direito<input value={extraFields.tireRearRight || ""} onChange={(e)=>updateExtra("tireRearRight",e.target.value)}/></label>
          <label>Ângulo do volante<input value={extraFields.steeringAngle || ""} onChange={(e)=>updateExtra("steeringAngle",e.target.value)}/></label>
          <label>Próximo alinhamento - 6 meses<input value={extraFields.nextReviewDate || ""} onChange={(e)=>updateExtra("nextReviewDate",e.target.value)}/></label>
          <label>Próximo alinhamento - 10.000 km<input value={extraFields.nextReviewKm || ""} onChange={(e)=>updateExtra("nextReviewKm",e.target.value)}/></label>
          <label className="wide">Observações técnicas<textarea value={notes} onChange={(e)=>setNotes(e.target.value)}/></label>
        </div>
        <p>As alterações aparecem automaticamente no laudo abaixo. Clique em <b>Salvar laudo</b> ao terminar.</p>
      </details>
      {readMessage && <div className={`ocr-message ${readingPdf ? "reading" : ""}`}>{readMessage}</div>}
      {pendingValues && (
        <section className="geometry-import-review" role="dialog" aria-modal="true" aria-label="Confirmar medidas lidas do laudo">
          <div className="geometry-import-card">
            <header>
              <div><small>LEITURA DO LAUDO</small><h2>Confirme as medidas antes de importar</h2></div>
              <button onClick={() => setPendingValues(null)} aria-label="Fechar conferência">×</button>
            </header>
            <p>Confira os valores lidos no relatório do alinhador. Eles só serão aplicados ao laudo depois da confirmação.</p>
            <div className="import-measure-table">
              <div className="import-measure-row heading"><b>Parâmetro</b><b>Antes E.</b><b>Antes D.</b><b>Especificação</b><b>Após E.</b><b>Após D.</b></div>
              {GEOMETRY_FIELDS.map(([label, defaultMin, defaultMax, single], index) => {
                const row = pendingValues[index] || {};
                if (!pendingValues[index]) return null;
                return <div className={`import-measure-row ${single ? "single" : ""}`} key={label}>
                  <b>{label}</b>
                  <input value={row.beforeLeft || ""} onChange={(e) => setPendingValues((current:any) => ({...current,[index]:{...current[index],beforeLeft:e.target.value}}))}/>
                  {!single && <input value={row.beforeRight || ""} onChange={(e) => setPendingValues((current:any) => ({...current,[index]:{...current[index],beforeRight:e.target.value}}))}/>} 
                  <span><input value={row.min ?? defaultMin} onChange={(e) => setPendingValues((current:any) => ({...current,[index]:{...current[index],min:e.target.value}}))}/> a <input value={row.max ?? defaultMax} onChange={(e) => setPendingValues((current:any) => ({...current,[index]:{...current[index],max:e.target.value}}))}/></span>
                  <input value={row.afterLeft || ""} onChange={(e) => setPendingValues((current:any) => ({...current,[index]:{...current[index],afterLeft:e.target.value}}))}/>
                  {!single && <input value={row.afterRight || ""} onChange={(e) => setPendingValues((current:any) => ({...current,[index]:{...current[index],afterRight:e.target.value}}))}/>} 
                </div>;
              })}
            </div>
            <footer>
              <button onClick={() => { setPendingValues(null); setReadMessage("Importação cancelada. Nenhuma medida foi alterada."); }}>Cancelar</button>
              <button className="primary" onClick={() => {
                setValues((current:any) => ({...current,...pendingValues}));
                setPendingValues(null);
                setReadMessage("Medidas confirmadas e importadas para o laudo. Confira o resultado e salve.");
              }}>Confirmar e importar medidas</button>
            </footer>
          </div>
        </section>
      )}
      {adminUnlockOpen && (
        <section className="geometry-admin-unlock no-print" role="dialog" aria-modal="true" aria-labelledby="admin-unlock-title">
          <form onSubmit={unlockMeasureEditing}>
            <header>
              <div><small>EDIÇÃO PROTEGIDA</small><h2 id="admin-unlock-title">Liberar alteração das medidas</h2></div>
              <button type="button" onClick={() => setAdminUnlockOpen(false)} aria-label="Fechar">×</button>
            </header>
            <p>Digite a senha exclusiva para liberar a alteração das medidas.</p>
            <label>Senha de edição<input type="password" inputMode="numeric" maxLength={4} value={adminPassword} onChange={(e)=>setAdminPassword(e.target.value.replace(/\D/g,""))} autoComplete="off" required autoFocus/></label>
            {adminUnlockError && <p className="geometry-admin-error" role="alert">{adminUnlockError}</p>}
            <footer><button type="button" onClick={() => setAdminUnlockOpen(false)}>Cancelar</button><button type="submit" className="primary" disabled={checkingAdmin}>{checkingAdmin ? "Conferindo..." : "Liberar edição"}</button></footer>
          </form>
        </section>
      )}
      <article className={`geometry-template-sheet geometry-a4-sheet ${measureEditing ? "measure-editing" : ""}`}>
        <header className="a4-report-header">
          <div className="a4-brand"><img src="/logo-monocenter.jpg" alt="Monocenter Alinhamento Técnico"/></div>
          <div className="a4-title"><b>LAUDO TÉCNICO DE GEOMETRIA</b><span>ALINHAMENTO 3D</span></div>
        </header>
        <section className="a4-customer-data">
          <div className="data-client"><small>CLIENTE</small><b>{appointment.client || appointment.name || "Não informado"}</b></div>
          <div className="data-vehicle"><small>VEÍCULO</small><b>{appointment.vehicle || appointment.model || "Não informado"}</b></div>
          <div className="data-year"><small>ANO / MODELO</small><b>{appointment.vehicleYear || appointment.year || "Não informado"}</b></div>
          <div className="data-plate"><small>PLACA</small><b>{appointment.plate || "Não informada"}</b></div>
          <div className="data-km"><small>KM</small><b>{appointment.km || "Não informado"}</b></div>
          <div className="data-rim"><small>ARO</small><b>{extraFields.rim || (appointment as any).rim || "Não informado"}</b></div>
          <div className="data-chassis"><small>CHASSI</small><b>{appointment.chassis || "Não informado"}</b></div>
          <div className="data-date"><small>DATA / HORA DO ALINHAMENTO</small><b>{extraFields.reportDate || new Date().toLocaleDateString("pt-BR")} · {extraFields.reportTime || new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}</b></div>
          <label className="data-tech"><small>TÉCNICO ALINHADOR *</small><input required value={technician} onChange={(e)=>setTechnician(e.target.value)} placeholder="Preencher"/></label>
        </section>

        <section className="a4-axis-section front">
          <h2>EIXO DIANTEIRO</h2>
          <div className="a4-axis-grid">
            <div className="a4-axle-visual">
              <div className="a4-angle-strip four">
                <span className={stateOf(afterLeftOf(values[0]),values[0]?.min??GEOMETRY_FIELDS[0][1],values[0]?.max??GEOMETRY_FIELDS[0][2])}><small>CAMBER E.</small><b>{afterLeftOf(values[0]) || "—"}</b></span>
                <span className={stateOf(afterLeftOf(values[1]),values[1]?.min??GEOMETRY_FIELDS[1][1],values[1]?.max??GEOMETRY_FIELDS[1][2])}><small>CASTER E.</small><b>{afterLeftOf(values[1]) || "—"}</b></span>
                <span className={stateOf(afterRightOf(values[1]),values[1]?.min??GEOMETRY_FIELDS[1][1],values[1]?.max??GEOMETRY_FIELDS[1][2])}><small>CASTER D.</small><b>{afterRightOf(values[1]) || "—"}</b></span>
                <span className={stateOf(afterRightOf(values[0]),values[0]?.min??GEOMETRY_FIELDS[0][1],values[0]?.max??GEOMETRY_FIELDS[0][2])}><small>CAMBER D.</small><b>{afterRightOf(values[0]) || "—"}</b></span>
              </div>
              <div className="a4-mechanical-image">
                <img src="/eixo-dianteiro-laudo.png" alt="Conjunto técnico do eixo dianteiro"/>
                <svg viewBox="0 0 600 250" preserveAspectRatio="none" aria-hidden="true">
                  <defs><marker id="a4fg" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0,0 L0,5 L5,2.5 z" fill="#07883e"/></marker><marker id="a4fr" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0,0 L0,5 L5,2.5 z" fill="#d71920"/></marker></defs>
                  <g className="angle-reference"><line x1="88" y1="214" x2="88" y2="58"/><line x1="512" y1="214" x2="512" y2="58"/><line x1="197" y1="174" x2="163" y2="52"/><line x1="403" y1="174" x2="437" y2="52"/></g>
                  {afterLeftOf(values[0]) && <line className="angle-measure" x1="88" y1="214" x2="88" y2="58" stroke={guideColor(0,afterLeftOf(values[0]))} markerEnd={stateOf(afterLeftOf(values[0]),values[0]?.min??GEOMETRY_FIELDS[0][1],values[0]?.max??GEOMETRY_FIELDS[0][2])==="ok"?"url(#a4fg)":"url(#a4fr)"} transform={`rotate(${clampAngle(afterLeftOf(values[0]),-4)} 88 214)`}/>} 
                  {afterRightOf(values[0]) && <line className="angle-measure" x1="512" y1="214" x2="512" y2="58" stroke={guideColor(0,afterRightOf(values[0]))} markerEnd={stateOf(afterRightOf(values[0]),values[0]?.min??GEOMETRY_FIELDS[0][1],values[0]?.max??GEOMETRY_FIELDS[0][2])==="ok"?"url(#a4fg)":"url(#a4fr)"} transform={`rotate(${clampAngle(afterRightOf(values[0]),4)} 512 214)`}/>} 
                  {afterLeftOf(values[1]) && <line className="angle-measure" x1="197" y1="174" x2="163" y2="52" stroke={guideColor(1,afterLeftOf(values[1]))} markerEnd={stateOf(afterLeftOf(values[1]),values[1]?.min??GEOMETRY_FIELDS[1][1],values[1]?.max??GEOMETRY_FIELDS[1][2])==="ok"?"url(#a4fg)":"url(#a4fr)"} transform={`rotate(${clampAngle(afterLeftOf(values[1]),-1.4)} 197 174)`}/>} 
                  {afterRightOf(values[1]) && <line className="angle-measure" x1="403" y1="174" x2="437" y2="52" stroke={guideColor(1,afterRightOf(values[1]))} markerEnd={stateOf(afterRightOf(values[1]),values[1]?.min??GEOMETRY_FIELDS[1][1],values[1]?.max??GEOMETRY_FIELDS[1][2])==="ok"?"url(#a4fg)":"url(#a4fr)"} transform={`rotate(${clampAngle(afterRightOf(values[1]),1.4)} 403 174)`}/>} 
                  {afterLeftOf(values[0]) && <text className="guide-label" x="88" y="38" textAnchor="middle" fill={guideColor(0,afterLeftOf(values[0]))}>CAMBER E.</text>}
                  {afterLeftOf(values[1]) && <text className="guide-label caster-label" x="190" y="38" textAnchor="middle" fill={guideColor(1,afterLeftOf(values[1]))}>CASTER E.</text>}
                  {afterRightOf(values[1]) && <text className="guide-label caster-label" x="410" y="38" textAnchor="middle" fill={guideColor(1,afterRightOf(values[1]))}>CASTER D.</text>}
                  {afterRightOf(values[0]) && <text className="guide-label" x="512" y="38" textAnchor="middle" fill={guideColor(0,afterRightOf(values[0]))}>CAMBER D.</text>}
                  {afterLeftOf(values[2]) && <line className="toe-measure" x1="35" y1="232" x2="137" y2="232" stroke={guideColor(2,afterLeftOf(values[2]))} transform={`rotate(${-clampAngle(afterLeftOf(values[2]),18)} 86 232)`} markerEnd={stateOf(afterLeftOf(values[2]),values[2]?.min??GEOMETRY_FIELDS[2][1],values[2]?.max??GEOMETRY_FIELDS[2][2])==="ok"?"url(#a4fg)":"url(#a4fr)"}/>} 
                  {afterRightOf(values[2]) && <line className="toe-measure" x1="565" y1="232" x2="463" y2="232" stroke={guideColor(2,afterRightOf(values[2]))} transform={`rotate(${clampAngle(afterRightOf(values[2]),18)} 514 232)`} markerEnd={stateOf(afterRightOf(values[2]),values[2]?.min??GEOMETRY_FIELDS[2][1],values[2]?.max??GEOMETRY_FIELDS[2][2])==="ok"?"url(#a4fg)":"url(#a4fr)"}/>} 
                </svg>
              </div>
              <div className="a4-toe-values"><span className={stateOf(afterLeftOf(values[2]),values[2]?.min??GEOMETRY_FIELDS[2][1],values[2]?.max??GEOMETRY_FIELDS[2][2])}>CONVERGÊNCIA E. <b>{afterLeftOf(values[2]) || "—"}</b></span><span className={stateOf(afterRightOf(values[2]),values[2]?.min??GEOMETRY_FIELDS[2][1],values[2]?.max??GEOMETRY_FIELDS[2][2])}>CONVERGÊNCIA D. <b>{afterRightOf(values[2]) || "—"}</b></span></div>
            </div>
            <div className="a4-measure-table">
              {measureHead}
              {GEOMETRY_FIELDS.slice(0,7).map((field,index)=>renderMeasureRow(field,index))}
            </div>
          </div>
        </section>

        <section className="a4-axis-section rear">
          <h2>EIXO TRASEIRO</h2>
          <div className="a4-axis-grid">
            <div className="a4-axle-visual">
              <div className="a4-angle-strip two"><span className={stateOf(afterLeftOf(values[7]),values[7]?.min??GEOMETRY_FIELDS[7][1],values[7]?.max??GEOMETRY_FIELDS[7][2])}><small>CAMBER E.</small><b>{afterLeftOf(values[7]) || "—"}</b></span><span className={stateOf(afterRightOf(values[7]),values[7]?.min??GEOMETRY_FIELDS[7][1],values[7]?.max??GEOMETRY_FIELDS[7][2])}><small>CAMBER D.</small><b>{afterRightOf(values[7]) || "—"}</b></span></div>
              <div className="a4-mechanical-image rear-image">
                <img src="/eixo-traseiro-laudo.png" alt="Conjunto técnico do eixo traseiro"/>
                <svg viewBox="0 0 600 230" preserveAspectRatio="none" aria-hidden="true">
                  <defs><marker id="a4rg" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0,0 L0,5 L5,2.5 z" fill="#07883e"/></marker><marker id="a4rr" markerWidth="5" markerHeight="5" refX="4" refY="2.5" orient="auto"><path d="M0,0 L0,5 L5,2.5 z" fill="#d71920"/></marker></defs>
                  <g className="angle-reference"><line x1="88" y1="198" x2="88" y2="50"/><line x1="512" y1="198" x2="512" y2="50"/></g>
                  {afterLeftOf(values[7]) && <line className="angle-measure" x1="88" y1="198" x2="88" y2="50" stroke={guideColor(7,afterLeftOf(values[7]))} markerEnd={stateOf(afterLeftOf(values[7]),values[7]?.min??GEOMETRY_FIELDS[7][1],values[7]?.max??GEOMETRY_FIELDS[7][2])==="ok"?"url(#a4rg)":"url(#a4rr)"} transform={`rotate(${clampAngle(afterLeftOf(values[7]),-4)} 88 198)`}/>} 
                  {afterRightOf(values[7]) && <line className="angle-measure" x1="512" y1="198" x2="512" y2="50" stroke={guideColor(7,afterRightOf(values[7]))} markerEnd={stateOf(afterRightOf(values[7]),values[7]?.min??GEOMETRY_FIELDS[7][1],values[7]?.max??GEOMETRY_FIELDS[7][2])==="ok"?"url(#a4rg)":"url(#a4rr)"} transform={`rotate(${clampAngle(afterRightOf(values[7]),4)} 512 198)`}/>} 
                  {afterLeftOf(values[7]) && <text className="guide-label" x="88" y="32" textAnchor="middle" fill={guideColor(7,afterLeftOf(values[7]))}>CAMBER E.</text>}
                  {afterRightOf(values[7]) && <text className="guide-label" x="512" y="32" textAnchor="middle" fill={guideColor(7,afterRightOf(values[7]))}>CAMBER D.</text>}
                  {afterLeftOf(values[8]) && <line className="toe-measure" x1="70" y1="220" x2="175" y2="220" stroke={guideColor(8,afterLeftOf(values[8]))} transform={`rotate(${-clampAngle(afterLeftOf(values[8]),18)} 122.5 220)`} markerEnd={stateOf(afterLeftOf(values[8]),values[8]?.min??GEOMETRY_FIELDS[8][1],values[8]?.max??GEOMETRY_FIELDS[8][2])==="ok"?"url(#a4rg)":"url(#a4rr)"}/>} 
                  {afterRightOf(values[8]) && <line className="toe-measure" x1="530" y1="220" x2="425" y2="220" stroke={guideColor(8,afterRightOf(values[8]))} transform={`rotate(${clampAngle(afterRightOf(values[8]),18)} 477.5 220)`} markerEnd={stateOf(afterRightOf(values[8]),values[8]?.min??GEOMETRY_FIELDS[8][1],values[8]?.max??GEOMETRY_FIELDS[8][2])==="ok"?"url(#a4rg)":"url(#a4rr)"}/>} 
                </svg>
              </div>
              <div className="a4-toe-values"><span className={stateOf(afterLeftOf(values[8]),values[8]?.min??GEOMETRY_FIELDS[8][1],values[8]?.max??GEOMETRY_FIELDS[8][2])}>CONVERGÊNCIA E. <b>{afterLeftOf(values[8]) || "—"}</b></span><span className={stateOf(afterRightOf(values[8]),values[8]?.min??GEOMETRY_FIELDS[8][1],values[8]?.max??GEOMETRY_FIELDS[8][2])}>CONVERGÊNCIA D. <b>{afterRightOf(values[8]) || "—"}</b></span></div>
            </div>
            <div className="a4-measure-table rear-table">
              {measureHead}
              {GEOMETRY_FIELDS.slice(7).map((field,offset)=>renderMeasureRow(field,offset+7))}
            </div>
          </div>
        </section>

        <section className="a4-extra-data">
          <div className="a4-extra-card"><h3>CONDIÇÃO DOS PNEUS</h3><label>Dianteiro esquerdo<input value={extraFields.tireFrontLeft||""} onChange={(e)=>updateExtra("tireFrontLeft",e.target.value)}/></label><label>Dianteiro direito<input value={extraFields.tireFrontRight||""} onChange={(e)=>updateExtra("tireFrontRight",e.target.value)}/></label><label>Traseiro esquerdo<input value={extraFields.tireRearLeft||""} onChange={(e)=>updateExtra("tireRearLeft",e.target.value)}/></label><label>Traseiro direito<input value={extraFields.tireRearRight||""} onChange={(e)=>updateExtra("tireRearRight",e.target.value)}/></label></div>
          <div className="a4-extra-card steering"><h3>ÂNGULO DO VOLANTE</h3><label>Posição / medida<input value={extraFields.steeringAngle||""} onChange={(e)=>updateExtra("steeringAngle",e.target.value)}/></label><div className="steering-status">VOLANTE CENTRALIZADO</div></div>
        </section>
        <p className="a4-unit-note"><b>UNIDADE DAS MEDIDAS:</b> sistema sexagesimal (60 graus): 1 grau (1°) corresponde a 60 minutos (60').</p>
        <section className="a4-report-footer">
          <label><b>OBSERVAÇÕES TÉCNICAS</b><textarea value={notes} onChange={(e)=>setNotes(e.target.value)}/></label>
          <div><b>PRÓXIMO ALINHAMENTO</b><small className="next-alignment-rule">6 meses ou 10.000 km<br/>o que ocorrer primeiro</small><label>Data<input value={extraFields.nextReviewDate||""} onChange={(e)=>updateExtra("nextReviewDate",e.target.value)}/></label><label>KM<input value={extraFields.nextReviewKm||""} onChange={(e)=>updateExtra("nextReviewKm",e.target.value)}/></label></div>
        </section>
        <footer className="a4-address">MONOCENTER ALINHAMENTO TÉCNICO · Av. Itavuvu, 5341 · Jd. Santa Cecília · Sorocaba/SP</footer>
      </article>

      <article className="legacy-geometry-template">
        <img className="geometry-template-bg" src="/laudo-geometria-template.png" alt="Laudo técnico de geometria Monocenter no modelo oficial"/>
        <div className="geometry-official-logo" aria-label="Logo oficial Monocenter">
          <img src="/logo-monocenter.jpg" alt="Monocenter Alinhamento Técnico"/>
        </div>
        <div className="geometry-template-overlay">
          <b className="header-value" style={{left:"14.4%",top:"10.15%"}}>{appointment.client || appointment.name || ""}</b>
          <b className="header-value" style={{left:"14.4%",top:"12.2%"}}>{appointment.vehicle || appointment.model || ""}</b>
          <b className="header-value" style={{left:"14.4%",top:"14.25%"}}>{appointment.vehicleYear || appointment.year || ""}</b>
          <b className="header-value" style={{left:"14.4%",top:"16.3%"}}>{appointment.plate || ""}</b>
          <b className="header-value right" style={{left:"50.8%",top:"10.15%"}}>{appointment.km || ""}</b>
          <b className="header-value right" style={{left:"50.8%",top:"12.2%"}}>{appointment.chassis || ""}</b>
          <b className="header-value date" style={{left:"50.8%",top:"14.25%"}}>{new Date().toLocaleDateString("pt-BR")}</b>
          <b className="header-value time" style={{left:"65.2%",top:"14.25%"}}>{new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"})}</b>
          <b className="header-value right" style={{left:"50.8%",top:"16.3%"}}>{technician}</b>
          {[
            [0,"23.2%"],[1,"26.9%"],[2,"30.7%"],[3,"34.4%"],[4,"37.5%"],
            [5,"56.8%"],[6,"60.7%"],[7,"63.5%"],[8,"65.4%"],
          ].flatMap(([field,top]:any)=>{
            const row=values[field]||{}, min=row.min??GEOMETRY_FIELDS[field][1], max=row.max??GEOMETRY_FIELDS[field][2];
            return [
              <b key={`${field}-l`} className={`cell-value ${stateOf(row.left,min,max)}`} style={{left:"70.8%",top}}>{row.left||""}</b>,
              <b key={`${field}-s`} className="cell-spec" style={{left:"81.7%",top}}>{min} a {max}</b>,
              <b key={`${field}-r`} className={`cell-value ${stateOf(row.right,min,max)}`} style={{left:"93.0%",top}}>{row.right||""}</b>,
            ];
          })}
          <input className="editable-report-field chassis-a" aria-label="Diagonal esquerda A" placeholder="Editar" value={extraFields.chassisA || ""} onChange={(e)=>updateExtra("chassisA",e.target.value)}/>
          <input className="editable-report-field chassis-b" aria-label="Diagonal direita B" placeholder="Editar" value={extraFields.chassisB || ""} onChange={(e)=>updateExtra("chassisB",e.target.value)}/>
          <input className="editable-report-field chassis-difference" aria-label="Diferença A menos B" placeholder="Editar" value={extraFields.chassisDifference || ""} onChange={(e)=>updateExtra("chassisDifference",e.target.value)}/>
          <input className="editable-report-field wheelbase-front" aria-label="Entre eixos dianteiro" placeholder="Editar" value={extraFields.wheelbaseFront || ""} onChange={(e)=>updateExtra("wheelbaseFront",e.target.value)}/>
          <input className="editable-report-field wheelbase-rear" aria-label="Entre eixos traseiro" placeholder="Editar" value={extraFields.wheelbaseRear || ""} onChange={(e)=>updateExtra("wheelbaseRear",e.target.value)}/>
          <input className="editable-report-field track-front" aria-label="Bitola dianteira" placeholder="Editar" value={extraFields.trackFront || ""} onChange={(e)=>updateExtra("trackFront",e.target.value)}/>
          <input className="editable-report-field track-rear" aria-label="Bitola traseira" placeholder="Editar" value={extraFields.trackRear || ""} onChange={(e)=>updateExtra("trackRear",e.target.value)}/>
          <input className="editable-report-field tire-front-left" aria-label="Condição pneu dianteiro esquerdo" placeholder="Editar" value={extraFields.tireFrontLeft || ""} onChange={(e)=>updateExtra("tireFrontLeft",e.target.value)}/>
          <input className="editable-report-field tire-front-right" aria-label="Condição pneu dianteiro direito" placeholder="Editar" value={extraFields.tireFrontRight || ""} onChange={(e)=>updateExtra("tireFrontRight",e.target.value)}/>
          <input className="editable-report-field tire-rear-left" aria-label="Condição pneu traseiro esquerdo" placeholder="Editar" value={extraFields.tireRearLeft || ""} onChange={(e)=>updateExtra("tireRearLeft",e.target.value)}/>
          <input className="editable-report-field tire-rear-right" aria-label="Condição pneu traseiro direito" placeholder="Editar" value={extraFields.tireRearRight || ""} onChange={(e)=>updateExtra("tireRearRight",e.target.value)}/>
          <input className="editable-report-field steering-angle" aria-label="Ângulo do volante" placeholder="Editar" value={extraFields.steeringAngle || ""} onChange={(e)=>updateExtra("steeringAngle",e.target.value)}/>
          <input className="editable-report-field next-review-date" aria-label="Data da próxima revisão" placeholder="Data" value={extraFields.nextReviewDate || ""} onChange={(e)=>updateExtra("nextReviewDate",e.target.value)}/>
          <input className="editable-report-field next-review-km" aria-label="Quilometragem da próxima revisão" placeholder="KM" value={extraFields.nextReviewKm || ""} onChange={(e)=>updateExtra("nextReviewKm",e.target.value)}/>
          <textarea className="editable-report-field template-notes" aria-label="Observações técnicas" value={notes} onChange={(e)=>setNotes(e.target.value)}/>
        </div>
      </article>
      <article className="geometry-sheet geometry-entry-sheet" aria-hidden="true">
        <header className="geometry-header">
          <div><strong>MONOCENTER</strong><small>ALINHAMENTO TÉCNICO</small></div>
          <h1>LAUDO TÉCNICO<br/>DE GEOMETRIA <small>ALINHAMENTO 3D</small></h1>
        </header>
        <section className="geometry-customer">
          <p><small>CLIENTE</small><b>{appointment.client || appointment.name || "Não informado"}</b></p>
          <p><small>VEÍCULO</small><b>{appointment.vehicle || appointment.model || "Não informado"}</b></p>
          <p><small>PLACA</small><b>{appointment.plate || "Não informada"}</b></p>
          <p><small>KM</small><b>{appointment.km || "Não informado"}</b></p>
          <p><small>DATA</small><b>{new Date().toLocaleDateString("pt-BR")}</b></p>
          <label><small>TÉCNICO</small><input value={technician} onChange={(e) => setTechnician(e.target.value)} placeholder="Nome do técnico"/></label>
        </section>
        <div className="geometry-legend"><span className="ok">■ Dentro da especificação</span><span className="bad">■ Fora da especificação</span></div>
        <section className="geometry-axis">
          <h2>EIXO DIANTEIRO</h2>
          <AxleTechnicalIllustration title="EIXO DIANTEIRO" leftCamber={values[0]?.left} rightCamber={values[0]?.right} leftToe={values[2]?.left} rightToe={values[2]?.right}/>
          <div className="geometry-table">
            <div className="geometry-row heading"><b>PARÂMETRO</b><b>ESQUERDA</b><b>ESPECIFICAÇÃO</b><b>DIREITA</b></div>
            {GEOMETRY_FIELDS.slice(0, 4).map(([label, defaultMin, defaultMax], index) => {
              const row = values[index] || {}, min = row.min ?? defaultMin, max = row.max ?? defaultMax;
              const leftState = stateOf(row.left, min, max), rightState = stateOf(row.right, min, max);
              return <div className="geometry-row" key={label}>
                <b>{label}</b>
                <input className={leftState} value={row.left || ""} onChange={(e) => updateValue(index,"left",e.target.value)} placeholder="0,00°"/>
                <span><input value={min} onChange={(e) => updateValue(index,"min",e.target.value)}/> a <input value={max} onChange={(e) => updateValue(index,"max",e.target.value)}/></span>
                <input className={rightState} value={row.right || ""} onChange={(e) => updateValue(index,"right",e.target.value)} placeholder="0,00°"/>
              </div>;
            })}
          </div>
        </section>
        <section className="geometry-axis rear-axis">
          <h2>EIXO TRASEIRO</h2>
          <AxleTechnicalIllustration rear title="EIXO TRASEIRO" leftCamber={values[4]?.left} rightCamber={values[4]?.right} leftToe={values[5]?.left} rightToe={values[5]?.right}/>
          <div className="geometry-table">
            <div className="geometry-row heading"><b>PARÂMETRO</b><b>ESQUERDA</b><b>ESPECIFICAÇÃO</b><b>DIREITA</b></div>
            {GEOMETRY_FIELDS.slice(4).map(([label, defaultMin, defaultMax], offset) => {
              const index = offset + 4, row = values[index] || {}, min = row.min ?? defaultMin, max = row.max ?? defaultMax;
              const leftState = stateOf(row.left, min, max), rightState = stateOf(row.right, min, max);
              return <div className="geometry-row" key={label}>
                <b>{label}</b>
                <input className={leftState} value={row.left || ""} onChange={(e) => updateValue(index,"left",e.target.value)} placeholder="0,00°"/>
                <span><input value={min} onChange={(e) => updateValue(index,"min",e.target.value)}/> a <input value={max} onChange={(e) => updateValue(index,"max",e.target.value)}/></span>
                <input className={rightState} value={row.right || ""} onChange={(e) => updateValue(index,"right",e.target.value)} placeholder="0,00°"/>
              </div>;
            })}
          </div>
          <div className="rear-summary">
            <p><small>CONVERGÊNCIA TOTAL</small><b className={stateOf(values[6]?.left, values[6]?.min ?? "-0.20", values[6]?.max ?? "0.40")}>{values[6]?.left || "--"}</b></p>
            <p><small>ÂNGULO DE IMPULSÃO</small><b className={stateOf(values[7]?.left, values[7]?.min ?? "-0.15", values[7]?.max ?? "0.15")}>{values[7]?.left || "--"}</b></p>
          </div>
        </section>
        <section className="geometry-notes"><h3>OBSERVAÇÕES TÉCNICAS</h3><textarea value={notes} onChange={(e) => setNotes(e.target.value)}/><aside><b>PRÓXIMA REVISÃO</b><span>A cada 10.000 km<br/>ou 6 meses.</span></aside></section>
      </article>
      {sourcePdf && <section className="source-pdf"><h3>{sourceIsImage ? "Imagem original do alinhador" : "PDF original do alinhador"}: {sourceName}</h3>{sourceIsImage ? <img src={sourcePdf} alt={`Imagem original do alinhador: ${sourceName}`} /> : <object data={sourcePdf} type="application/pdf"><a href={sourcePdf} target="_blank">Abrir PDF original</a></object>}</section>}
      <style>{`
        .geometry-toolbar{display:flex;gap:10px;align-items:center;justify-content:flex-end;margin-bottom:14px}.geometry-version{margin-right:auto;border-radius:999px;background:#e9f8ef;color:#08783b;padding:7px 11px;font-size:12px;font-weight:900}.geometry-toolbar button,.pdf-upload{border:1px solid #cad2dc;border-radius:9px;background:#fff;padding:11px 14px;font-weight:800;cursor:pointer}.pdf-upload{background:#111d2b;color:#fff}.pdf-upload.disabled{opacity:.65;cursor:wait}.pdf-upload input{display:none}.geometry-extra-editor{max-width:1050px;margin:0 auto 14px;border:1px solid #b9c8da;border-radius:12px;background:#fff;overflow:hidden}.geometry-extra-editor summary{padding:13px 16px;background:#111d2b;color:#fff;font-weight:900;cursor:pointer}.geometry-extra-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;padding:14px}.geometry-extra-grid label{display:flex;flex-direction:column;gap:5px;color:#344054;font-size:12px;font-weight:800}.geometry-extra-grid input,.geometry-extra-grid textarea{width:100%;box-sizing:border-box;border:1px solid #9fb0c3;border-radius:7px;background:#fff;padding:9px;color:#111;font-size:14px}.geometry-extra-grid .wide{grid-column:1/-1}.geometry-extra-grid textarea{min-height:70px;resize:vertical}.geometry-extra-editor>p{margin:0;padding:0 14px 14px;color:#475467}.ocr-message{max-width:1050px;margin:0 auto 14px;padding:12px 15px;border:1px solid #9dc0f8;border-radius:10px;background:#edf5ff;color:#174c91;font-weight:800}.ocr-message.reading{animation:pulse 1s infinite alternate}@keyframes pulse{to{opacity:.65}}.geometry-import-review{position:fixed;inset:0;z-index:1000;display:grid;place-items:center;padding:20px;background:#07111dcc}.geometry-import-card{width:min(900px,96vw);max-height:92vh;overflow:auto;border-radius:16px;background:#fff;box-shadow:0 24px 80px #0008}.geometry-import-card>header{display:flex;align-items:flex-start;justify-content:space-between;padding:18px 20px;background:#111d2b;color:#fff;border-bottom:5px solid #e31b23}.geometry-import-card h2{margin:3px 0 0}.geometry-import-card header small{color:#ff4a52;font-weight:900}.geometry-import-card header button{border:0;background:transparent;color:#fff;font-size:30px;line-height:1;cursor:pointer}.geometry-import-card>p{margin:0;padding:15px 20px;background:#edf5ff}.import-measure-table{margin:16px 20px;border:1px solid #d8e0e8}.import-measure-row{display:grid;grid-template-columns:1.45fr .7fr 1.15fr .7fr;border-top:1px solid #d8e0e8}.import-measure-row:first-child{border-top:0}.import-measure-row>*{min-width:0;padding:10px;border:0;border-right:1px solid #d8e0e8}.import-measure-row.heading{background:#111d2b;color:#fff}.import-measure-row input{text-align:center;font-weight:800;background:#f8fafc}.import-measure-row>span{display:flex;align-items:center;justify-content:center;gap:5px}.import-measure-row>span input{width:72px;padding:5px}.geometry-import-card>footer{display:flex;justify-content:flex-end;gap:10px;padding:0 20px 20px}.geometry-import-card>footer button{padding:11px 15px;border:1px solid #cbd5e1;border-radius:9px;background:#fff;font-weight:900}.geometry-import-card>footer .primary{background:#168b4b;color:#fff;border-color:#168b4b}.geometry-sheet{max-width:1050px;margin:auto;background:#fff;border:1px solid #d8e0e8;border-radius:12px;overflow:hidden;box-shadow:0 12px 30px #0f172a14}.geometry-header{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:center;padding:24px 32px;background:linear-gradient(120deg,#0d1622,#05070a);color:#fff;border-bottom:5px solid #e31b23}.geometry-header>div{display:flex;flex-direction:column}.geometry-header strong{font-size:34px;color:#e31b23;letter-spacing:-1px}.geometry-header small{letter-spacing:4px}.geometry-header h1{margin:0;font-size:31px;line-height:.95;border-left:3px solid #e31b23;padding-left:24px}.geometry-header h1 small{display:block;margin-top:10px;font-size:12px}.geometry-customer{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:#d8e0e8;margin:18px}.geometry-customer p,.geometry-customer label{display:flex;flex-direction:column;gap:4px;margin:0;padding:10px 12px;background:#fff}.geometry-customer small{font-weight:800;color:#667085}.geometry-customer input{border:0;border-bottom:1px solid #ccd5df;padding:3px;font-weight:800}.geometry-legend{display:flex;justify-content:flex-end;gap:20px;margin:0 20px 12px;font-weight:800}.geometry-legend .ok{color:#079447}.geometry-legend .bad{color:#df171f}.geometry-axis{margin:0 18px 18px;border:1px solid #d8e0e8}.geometry-axis h2,.geometry-notes h3{margin:0;padding:10px 16px;background:#111d2b;color:#fff;border-left:6px solid #e31b23}.axle-illustration{position:relative;min-height:320px;background:radial-gradient(circle at center,#fff,#eef1f4);overflow:hidden}.axle-illustration>h3{position:absolute;left:50%;top:14px;transform:translateX(-50%);margin:0;color:#111d2b}.axle-illustration svg{display:block;width:100%;height:280px;margin-top:30px}.axle-label,.axle-toe{position:absolute;z-index:2;display:flex;flex-direction:column;align-items:center;color:#df171f}.axle-label b,.axle-toe b{font-size:22px}.axle-label span,.axle-toe span{font-size:10px;font-weight:900}.axle-label.left{left:10%;top:45px}.axle-label.right{right:10%;top:45px}.axle-toe.left{left:8%;bottom:12px;color:#079447}.axle-toe.right{right:8%;bottom:12px;color:#079447}.geometry-row{display:grid;grid-template-columns:1.35fr .65fr 1fr .65fr;align-items:stretch;border-top:1px solid #d8e0e8}.geometry-row>*{padding:9px;border:0;border-right:1px solid #d8e0e8;min-width:0}.geometry-row.heading{background:#111d2b;color:#fff}.geometry-row input{text-align:center;font-weight:900;font-size:15px;background:#f8fafc}.geometry-row>input.ok,.rear-summary b.ok{color:#07883e;background:#e9f8ef}.geometry-row>input.bad,.rear-summary b.bad{color:#cf121b;background:#fff0f1}.geometry-row>span{display:flex;align-items:center;justify-content:center;gap:4px}.geometry-row>span input{width:48px;padding:3px}.rear-summary{display:grid;grid-template-columns:1fr 1fr;gap:1px;background:#d8e0e8}.rear-summary p{display:flex;align-items:center;justify-content:space-between;margin:0;padding:12px;background:#fff}.rear-summary small{font-weight:900}.rear-summary b{padding:5px 10px;border-radius:7px}.geometry-notes{display:grid;grid-template-columns:1fr 220px;margin:18px;border:1px solid #d8e0e8}.geometry-notes h3{grid-column:1/-1}.geometry-notes textarea{min-height:90px;border:0;padding:12px;resize:vertical}.geometry-notes aside{display:flex;flex-direction:column;justify-content:center;gap:8px;padding:12px;border-left:1px solid #d8e0e8}.source-pdf{max-width:1050px;margin:18px auto;background:#fff;padding:15px;border-radius:12px}.source-pdf object{width:100%;height:680px}.source-pdf img{display:block;width:100%;max-height:760px;object-fit:contain;background:#eef1f4}.source-pdf h3{margin-top:0}
        .a4-measure-row input[readonly]{cursor:not-allowed}.measure-editing .a4-measure-row input:not([readonly]){outline:1px solid #e0a800;outline-offset:-1px;background:#fff9d8}.measure-parameter-head{position:relative!important;padding-right:7mm!important}.measure-edit-button{position:absolute;right:.7mm;top:50%;display:flex;align-items:center;justify-content:center;width:5.5mm;height:5.5mm;padding:0;border:.25mm solid #8ea0b5;border-radius:1.2mm;background:#fff;color:#152236;font-size:8pt;line-height:1;transform:translateY(-50%);cursor:pointer}.measure-edit-button.unlocked{border-color:#07883e;background:#e7f8ee}.geometry-admin-unlock{position:fixed;z-index:10000;inset:0;display:grid;place-items:center;padding:20px;background:#0f172ab8}.geometry-admin-unlock form{width:min(440px,100%);padding:20px;border-radius:14px;background:#fff;box-shadow:0 24px 70px #0006}.geometry-admin-unlock header{display:flex;align-items:flex-start;justify-content:space-between;gap:16px}.geometry-admin-unlock header small{color:#d71920;font-weight:900}.geometry-admin-unlock h2{margin:4px 0 0;font-size:21px}.geometry-admin-unlock header>button{width:38px;height:38px;border:1px solid #d8e0e8;border-radius:9px;background:#fff;font-size:24px}.geometry-admin-unlock>form>p{margin:14px 0;color:#475467}.geometry-admin-unlock label{display:grid;gap:6px;margin-top:12px;font-weight:800}.geometry-admin-unlock input{height:42px;padding:0 12px;border:1px solid #aeb9c7;border-radius:8px;font-size:16px}.geometry-admin-unlock footer{display:flex;justify-content:flex-end;gap:10px;margin-top:18px}.geometry-admin-error{padding:9px 11px;border-radius:7px;background:#fff0f1!important;color:#b42318!important;font-weight:800}@media print{.no-print,.measure-edit-button,.geometry-admin-unlock{display:none!important}}
        .legacy-geometry-template{display:none!important}
        .geometry-a4-sheet{box-sizing:border-box;width:210mm;max-width:100%;height:297mm;margin:0 auto 18px;padding:5mm;background:#fff;color:#111;overflow:hidden;font-family:Arial,Helvetica,sans-serif;box-shadow:0 12px 30px #0f172a20}
        .geometry-a4-sheet *{box-sizing:border-box}.geometry-a4-sheet input,.geometry-a4-sheet textarea{min-width:0;color:#111;font-family:inherit}
        .a4-report-header{height:18mm;display:grid;grid-template-columns:62mm 1fr;align-items:center;background:#101d2d;border-bottom:2mm solid #e31b23;color:#fff;overflow:hidden}.a4-brand{height:16mm;padding:1.5mm 4mm;background:#fff}.a4-brand img{display:block;width:100%;height:100%;object-fit:contain}.a4-title{display:flex;flex-direction:column;justify-content:center;height:100%;padding-left:7mm;border-left:.4mm solid #ffffff55}.a4-title b{font-size:16pt;line-height:1.05;letter-spacing:.2mm}.a4-title span{margin-top:1.2mm;color:#ff323b;font-size:8.5pt;font-weight:900;letter-spacing:1.2mm}
        .a4-customer-data{height:23mm;display:grid;grid-template-columns:1.25fr 1.25fr .8fr .75fr;grid-template-rows:1fr 1fr;gap:.5mm;margin:2mm 0;background:#d8e0e8;overflow:hidden}.a4-customer-data>div,.a4-customer-data>label{display:flex;min-width:0;flex-direction:column;justify-content:center;margin:0;padding:1.2mm 2.1mm;background:#fff;overflow:hidden}.a4-customer-data small{color:#5d6877;font-size:6.5pt;font-weight:900;line-height:1}.a4-customer-data b,.a4-customer-data input{width:100%;margin-top:.8mm;border:0;background:transparent;font-size:8.2pt;font-weight:800;line-height:1.1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.a4-customer-data input{padding:0;border-bottom:.25mm dashed #9aa5b2}
        .a4-axis-section{height:69mm;margin:0 0 2mm;border:.3mm solid #cfd7e1;overflow:hidden}.a4-axis-section.rear{height:58mm}.a4-axis-section h2{height:7mm;margin:0;padding:1.65mm 3mm;background:#101d2d;border-left:2.4mm solid #e31b23;color:#fff;font-size:10pt;line-height:1}.a4-axis-grid{display:grid;grid-template-columns:53% 47%;height:calc(100% - 7mm)}
        .a4-axle-visual{position:relative;display:grid;grid-template-rows:9mm 1fr 7mm;border-right:.3mm solid #cfd7e1;background:linear-gradient(#fff,#f5f7f9);overflow:hidden}.a4-angle-strip{display:grid;align-items:stretch;background:#f5f7f9;border-bottom:.25mm solid #d6dde6}.a4-angle-strip.four{grid-template-columns:repeat(4,1fr)}.a4-angle-strip.two{grid-template-columns:repeat(2,1fr)}.a4-angle-strip span{display:flex;flex-direction:column;align-items:center;justify-content:center;border-right:.25mm solid #d6dde6;line-height:1}.a4-angle-strip span:last-child{border-right:0}.a4-angle-strip small{font-size:5.4pt;font-weight:900}.a4-angle-strip b{margin-top:.7mm;font-size:8pt}.a4-angle-strip .ok,.a4-toe-values .ok{color:#07883e}.a4-angle-strip .bad,.a4-toe-values .bad{color:#cf121b}.a4-angle-strip .pending{color:#4d5968}
        .a4-mechanical-image{position:relative;min-height:0;overflow:hidden}.a4-mechanical-image img{position:absolute;inset:1mm 7mm .5mm;width:calc(100% - 14mm);height:calc(100% - 1.5mm);object-fit:contain}.a4-mechanical-image svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}.a4-mechanical-image line{vector-effect:non-scaling-stroke}.a4-toe-values{display:grid;grid-template-columns:1fr 1fr;align-items:center;border-top:.25mm solid #d6dde6;background:#fff}.a4-toe-values span{padding:0 2mm;text-align:center;font-size:5.6pt;font-weight:900;white-space:nowrap}.a4-toe-values b{margin-left:1mm;font-size:7.3pt}
        .a4-measure-table{display:grid;grid-template-rows:7mm repeat(5,1fr);height:100%;overflow:hidden}.a4-measure-table.rear-table{grid-template-rows:7mm repeat(4,1fr)}.a4-measure-head,.a4-measure-row{display:grid;grid-template-columns:1.35fr .62fr 1.12fr .62fr;align-items:stretch}.a4-measure-head{background:#101d2d;color:#fff}.a4-measure-head>*{display:flex;align-items:center;justify-content:center;padding:1mm;border-right:.25mm solid #ffffff38;font-size:6.3pt}.a4-measure-row{border-top:.25mm solid #d8e0e8}.a4-measure-row>*{min-width:0;border:0;border-right:.25mm solid #d8e0e8}.a4-measure-row>b{display:flex;align-items:center;padding:1mm 1.7mm;font-size:6.7pt;line-height:1.08}.a4-measure-row>input{width:100%;padding:.5mm;text-align:center;background:#f8fafc;font-size:7.8pt;font-weight:900}.a4-measure-row>input.ok{color:#07883e;background:#e8f8ef}.a4-measure-row>input.bad{color:#cf121b;background:#fff0f1}.a4-measure-row>span{display:flex;align-items:center;justify-content:center;gap:.5mm;padding:.4mm;font-size:6pt}.a4-measure-row>span input{width:42%;border:0;border-bottom:.25mm dotted #9aa5b2;background:#fff;text-align:center;font-size:6.3pt;font-weight:800}
        .a4-extra-data{height:50mm;display:grid;grid-template-columns:1.12fr 1fr .88fr;gap:1.5mm;margin-bottom:2mm;overflow:hidden}.a4-extra-card{border:.3mm solid #cfd7e1;overflow:hidden}.a4-extra-card h3{height:7mm;margin:0;padding:1.8mm 2.2mm;background:#101d2d;color:#fff;font-size:7.4pt}.a4-extra-card label{display:grid;grid-template-columns:1.25fr .75fr;align-items:center;height:6mm;padding:0 1.8mm;border-top:.25mm solid #d8e0e8;font-size:6.3pt;font-weight:800}.a4-extra-card input{width:100%;height:4.4mm;border:0;border-bottom:.25mm dashed #9ca7b4;background:#fffceb;text-align:center;font-size:6.7pt;font-weight:800}.a4-extra-card.steering label{grid-template-columns:1fr;height:15mm;padding:2mm}.a4-extra-card.steering label input{height:7mm;margin-top:1mm;font-size:9pt}.steering-status{margin:4mm 3mm;padding:3mm 1mm;border:.3mm solid #cfd7e1;border-radius:2mm;color:#07883e;text-align:center;font-size:7.2pt;font-weight:900}
        .a4-report-footer{height:29mm;display:grid;grid-template-columns:1fr 50mm;border:.3mm solid #cfd7e1;overflow:hidden}.a4-report-footer>label{display:flex;flex-direction:column;padding:2mm}.a4-report-footer>label>b,.a4-report-footer>div>b{font-size:7pt}.a4-report-footer textarea{flex:1;width:100%;margin-top:1mm;padding:1.5mm;border:.25mm solid #d5dde6;background:#fff;resize:none;font-size:7.2pt;line-height:1.3}.a4-report-footer>div{display:grid;grid-template-columns:1fr 1fr;gap:1.5mm;padding:2mm;border-left:.3mm solid #cfd7e1}.a4-report-footer>div>b{grid-column:1/-1}.a4-report-footer>div label{font-size:6.2pt;font-weight:800}.a4-report-footer>div input{width:100%;margin-top:1mm;padding:1mm;border:.25mm solid #d5dde6;background:#fffceb;font-size:7pt}.a4-address{height:7mm;display:flex;align-items:center;justify-content:center;background:#101d2d;color:#fff;font-size:6.2pt;font-weight:700;letter-spacing:.15mm}
        @media(max-width:900px){.geometry-a4-sheet{width:100%;height:auto;min-height:297mm;padding:3mm}.a4-report-header{grid-template-columns:42% 58%}.a4-title b{font-size:12pt}.a4-title span{font-size:7pt}.a4-customer-data{grid-template-columns:1fr 1fr}.a4-axis-grid{grid-template-columns:51% 49%}.a4-measure-row>b{font-size:5.8pt}.a4-extra-card label{font-size:5.7pt}}
        @media(max-width:720px){.geometry-toolbar{display:grid}.geometry-extra-grid{grid-template-columns:1fr 1fr}.geometry-customer{grid-template-columns:1fr 1fr}.geometry-header{grid-template-columns:1fr}.geometry-header h1{font-size:24px}.geometry-row{grid-template-columns:1.2fr .7fr 1fr .7fr;font-size:11px}.geometry-row>*{padding:6px}.geometry-notes{grid-template-columns:1fr}.geometry-notes aside{border-left:0;border-top:1px solid #d8e0e8}.geometry-a4-sheet{min-width:760px;transform-origin:top left}}
        .geometry-entry-sheet{display:none!important}.geometry-template-sheet{position:relative;container-type:inline-size;max-width:1024px;margin:0 auto 18px;background:#fff;box-shadow:0 12px 30px #0f172a20}.geometry-template-bg{position:relative;z-index:1;display:block;width:100%;height:auto}
        .geometry-official-logo{position:absolute;z-index:5;left:2.2%;top:.6%;width:36%;height:7.5%;overflow:hidden;background:#080b0e;text-align:center}.geometry-official-logo img{display:block;width:100%;height:78%;object-fit:cover;object-position:center center;filter:brightness(0) invert(1)}.geometry-official-logo span{display:block;margin-top:-.25cqw;color:#fff;font:600 1.05cqw/1 Arial,sans-serif;letter-spacing:.34cqw}
        .geometry-dynamic-guides{position:absolute;z-index:3;inset:0;width:100%;height:100%;pointer-events:none}.geometry-template-overlay{position:absolute;z-index:4;inset:0;font-family:Arial,sans-serif;color:#111;pointer-events:none}.geometry-template-overlay>b{position:absolute;max-width:27%;overflow:hidden;text-overflow:ellipsis;font-size:12px;font-size:1.18cqw;line-height:1.1;white-space:nowrap}.geometry-template-overlay .header-value{width:20%;padding:0 .35cqw .32cqw;background:#fff;overflow:hidden}.geometry-template-overlay .header-value.right{width:18%}.geometry-template-overlay .header-value.date{width:8.2%}.geometry-template-overlay .header-value.time{width:7%}
        .geometry-template-overlay .measure{font-size:9px;font-size:.85cqw;transform:translateX(-50%);padding:.08cqw .2cqw;background:#fffffff5;border-radius:3px;box-shadow:0 0 0 1px #ffffff80}.geometry-template-overlay .diagram-mask{display:none!important}.geometry-template-overlay .ok{color:#07883e}.geometry-template-overlay .bad{color:#df171f}.geometry-template-overlay .pending{color:#111}.geometry-template-overlay .cell-value{width:8%;text-align:center;transform:translateX(-50%);font-size:13px;font-size:1.2cqw;padding:.15% 0;background:#fffffff5}.geometry-template-overlay .cell-spec{width:13%;text-align:center;transform:translateX(-50%);font-size:10px;font-size:.94cqw;font-weight:700;padding:.2% 0;background:#fffffff5}
        .editable-report-field{position:absolute;z-index:7;box-sizing:border-box;pointer-events:auto!important;border:0;border-bottom:1px solid #7c8793;background:#fffdf2;padding:0 .25cqw;color:#111;font:700 1cqw/1.2 Arial,sans-serif;text-align:center;outline:none}.editable-report-field:focus{background:#fff1a8;box-shadow:0 0 0 2px #d91d2a}.chassis-a{left:35.7%;top:76.05%;width:8%}.chassis-b{left:35.7%;top:78.02%;width:8%}.chassis-difference{left:35.7%;top:79.95%;width:8%}.wheelbase-front{left:35.7%;top:82.05%;width:8%}.wheelbase-rear{left:35.7%;top:84.02%;width:8%}.track-front{left:35.7%;top:85.98%;width:8%}.track-rear{left:35.7%;top:87.92%;width:8%}.tire-front-left{left:54.8%;top:78.2%;width:7.6%}.tire-front-right{left:69.8%;top:78.2%;width:7.6%}.tire-rear-left{left:54.8%;top:84.55%;width:7.6%}.tire-rear-right{left:69.8%;top:84.55%;width:7.6%}.steering-angle{left:84.2%;top:75.8%;width:10%}.next-review-date{left:82.6%;top:93.2%;width:14%}.next-review-km{left:82.6%;top:95.1%;width:14%}.template-notes{left:3.4%;top:93.65%;width:70%;height:3.65%;resize:none;text-align:left;line-height:1.45;border:0;background:#ffffffee;padding:.15cqw .4cqw;font-size:9px;font-size:.82cqw;overflow:hidden}.print-geometry-button{pointer-events:auto!important;cursor:pointer!important;opacity:1!important}
        .geometry-official-logo{left:2.2%;top:.5%;width:34.5%;height:7.6%;display:flex;align-items:center;justify-content:center;background:#fff}.geometry-official-logo img{width:96%;height:92%;object-fit:contain;object-position:center;filter:none}.geometry-official-logo span{display:none}
        .geometry-template-overlay{pointer-events:auto}.geometry-template-overlay>b{pointer-events:none}.geometry-template-overlay .header-value{display:flex;align-items:center;width:21%;height:1.55%;min-height:0;padding:0 .45cqw;background:#fff;overflow:hidden}.geometry-template-overlay .header-value.right{width:19%}.geometry-template-overlay .header-value.date{width:9.2%}.geometry-template-overlay .header-value.time{width:8%}
        .editable-report-field{z-index:12;height:1.65%;pointer-events:auto!important;cursor:text;border:1px solid #e7c95b;border-radius:2px;background:#fff9d8;padding:0 .3cqw}.editable-report-field::placeholder{color:#78691e;opacity:1}.template-notes{left:3.4%;top:93.55%;width:70%;height:4.05%;padding:.34cqw .45cqw 0;border:0;border-radius:0;background:repeating-linear-gradient(to bottom,#fff 0,#fff 1.22cqw,#aeb5bd 1.27cqw,#fff 1.33cqw);font-size:.82cqw;line-height:1.33cqw;overflow:hidden}
        .geometry-toolbar{position:relative!important;z-index:100!important}.geometry-toolbar button,.geometry-toolbar .pdf-upload{position:relative!important;z-index:101!important;pointer-events:auto!important}
        .a4-report-header{align-items:stretch!important;background:#fff!important;border:.3mm solid #d8e0e8!important;border-bottom:2mm solid #e31b23!important}.a4-brand{display:flex!important;align-items:center!important;justify-content:center!important;height:100%!important;padding:1mm 4mm!important;background:#fff!important}.a4-title{height:100%!important;padding-left:7mm!important;border-left:0!important;background:#101d2d!important}.a4-title b{font-family:Arial,Helvetica,sans-serif!important;font-weight:800!important;letter-spacing:0!important}.a4-title span{font-family:Arial,Helvetica,sans-serif!important;font-weight:800!important;letter-spacing:.8mm!important}
        .a4-mechanical-image .angle-reference line{stroke:#59636e;stroke-width:1.8;stroke-dasharray:5 4;opacity:.72}.a4-mechanical-image .angle-measure{stroke-width:3.2;stroke-linecap:round}.a4-mechanical-image .toe-measure{stroke-width:3.2;stroke-linecap:round}.a4-toe-values span{font-weight:800!important}
        .a4-report-header{display:grid!important;position:static!important;top:auto!important;z-index:auto!important;height:17mm!important;grid-template-columns:52mm 1fr!important;padding:0!important}.a4-brand{padding:2.5mm 7mm!important}.a4-brand img{width:100%!important;height:10.5mm!important;object-fit:contain!important}.a4-title{padding-left:6mm!important;background:#fff!important;border-left:.3mm solid #d8e0e8!important}.a4-title b{color:#111!important;font-size:15pt!important}.a4-title span{color:#e31b23!important;font-size:8pt!important}
        .a4-customer-data{height:24mm!important}.a4-axis-section{height:82mm!important}.a4-axis-section.rear{height:70mm!important}.a4-extra-data{height:30mm!important;grid-template-columns:1fr 1fr!important}.a4-report-footer{height:39mm!important}.a4-mechanical-image .guide-label{font-family:Arial,Helvetica,sans-serif;font-size:11px;font-weight:900;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}.a4-toe-values .ok{color:#07883e!important}.a4-toe-values .bad{color:#cf121b!important}.a4-toe-values .pending{color:#4d5968!important}.a4-measure-row>b{line-height:1.2!important}.a4-measure-head>*{line-height:1.15!important}
        .a4-axis-grid{grid-template-columns:46% 54%!important}.a4-measure-table{grid-template-rows:10mm repeat(7,1fr)!important}.a4-measure-table.rear-table{grid-template-rows:10mm repeat(5,1fr)!important}.a4-measure-head{display:grid!important;grid-template-columns:1.3fr 1.12fr 1fr 1.12fr!important;background:#fff!important;color:#111!important;border-bottom:.45mm solid #e31b23!important}.a4-measure-head>b,.a4-measure-head>span{min-width:0;border-right:.25mm solid #cfd7e1!important}.a4-measure-head>b{display:flex;align-items:center;justify-content:center;padding:.7mm;font-size:5.3pt!important;text-align:center}.a4-measure-head>span{display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr;align-items:center;text-align:center}.a4-measure-head>span strong{grid-column:1/-1;padding:.45mm .2mm;border-bottom:.25mm solid #cfd7e1;font-size:4.8pt;line-height:1}.a4-measure-head>span i{font-size:4.7pt;font-style:normal}.a4-measure-row{grid-template-columns:1.3fr .56fr .56fr 1fr .56fr .56fr!important}.a4-measure-row.single>input:nth-of-type(1){grid-column:2/4}.a4-measure-row.single>span{grid-column:4}.a4-measure-row.single>input:nth-of-type(2){grid-column:5/7}.a4-measure-row>b{font-size:5.45pt!important;padding:.7mm 1mm!important}.a4-measure-row>input{font-size:6.2pt!important;padding:.25mm!important}.a4-measure-row>span{gap:.2mm!important;padding:.2mm!important;font-size:4.7pt!important}.a4-measure-row>span input{width:43%!important;font-size:5pt!important}.a4-axis-section h2,.a4-extra-card h3{background:#fff!important;color:#111!important;border-top:0!important;border-bottom:.45mm solid #e31b23!important}.a4-axis-section h2{border-left:2.4mm solid #e31b23!important}.a4-extra-card h3{border-left:1.5mm solid #e31b23!important}.a4-address{background:#fff!important;color:#111!important;border-top:.55mm solid #e31b23!important}.a4-unit-note{display:flex;align-items:center;height:8mm;margin:0;padding:0 2mm;border:.3mm solid #cfd7e1;border-bottom:0;background:#fff;color:#4b5563;font-size:6.1pt}.a4-unit-note b{margin-right:1.2mm;color:#111}.a4-extra-card label{height:5.5mm!important}.a4-extra-card.steering label{height:11mm!important}.steering-status{margin:2mm 3mm!important;padding:2mm 1mm!important}
        /* V17: mantém todos os títulos legíveis e as guias junto às rodas. */
        .a4-customer-data small{display:block!important;min-height:2.6mm!important;line-height:1.25!important;overflow:visible!important}.a4-customer-data b,.a4-customer-data input{margin-top:.45mm!important;line-height:1.2!important}.a4-customer-data input{height:4.3mm!important}.a4-customer-data>label{justify-content:flex-start!important;padding-top:1.35mm!important;overflow:visible!important}
        .a4-mechanical-image .guide-label{font-family:Arial,Helvetica,sans-serif!important;font-size:9.5px!important;font-weight:800!important;letter-spacing:.15px!important;paint-order:stroke!important;stroke:#fff!important;stroke-width:2.2px!important;stroke-linejoin:round!important}.a4-mechanical-image .guide-label.caster-label{font-size:9px!important;stroke-width:2px!important}
        .a4-measure-table{grid-template-rows:12mm repeat(7,1fr)!important}.a4-measure-table.rear-table{grid-template-rows:12mm repeat(5,1fr)!important}.a4-measure-head{overflow:visible!important}.a4-measure-head>*{line-height:1.25!important;overflow:visible!important}.a4-measure-head>b{padding:1mm .7mm!important;line-height:1.25!important;white-space:normal!important}.a4-measure-head>span{grid-template-rows:minmax(5.8mm,auto) 1fr!important;align-items:stretch!important;overflow:visible!important}.a4-measure-head>span strong{display:flex!important;align-items:center!important;justify-content:center!important;min-height:5.8mm!important;padding:.8mm .3mm!important;line-height:1.25!important;white-space:normal!important;overflow:visible!important}.a4-measure-head>span i{display:flex!important;align-items:center!important;justify-content:center!important;padding:.45mm!important;line-height:1.2!important}
        .a4-axis-section h2,.a4-extra-card h3{display:flex!important;align-items:center!important;line-height:1.2!important;overflow:visible!important}.a4-extra-card h3{height:7mm!important;margin:0!important;padding:1mm 2.2mm!important;font-size:7.4pt!important;white-space:nowrap!important}
        /* V18: cabeçalho completo, mais espaço nos pneus/volante e observações compactas. */
        .a4-customer-data{grid-template-columns:repeat(6,minmax(0,1fr))!important;grid-template-rows:repeat(2,minmax(0,1fr))!important;overflow:visible!important}.a4-customer-data .data-client{grid-column:span 2}.a4-customer-data .data-vehicle{grid-column:span 2}.a4-customer-data .data-year,.a4-customer-data .data-plate,.a4-customer-data .data-km,.a4-customer-data .data-rim{grid-column:span 1}.a4-customer-data .data-chassis{grid-column:span 1}.a4-customer-data .data-date{grid-column:span 2}.a4-customer-data .data-tech{grid-column:span 1}.a4-customer-data>div,.a4-customer-data>label{justify-content:flex-start!important;padding:1.1mm 1.6mm!important;overflow:visible!important}.a4-customer-data small{flex:0 0 auto!important}.a4-customer-data b,.a4-customer-data input{flex:0 0 auto!important;min-height:3.8mm!important;line-height:1.25!important}
        .a4-measure-row{overflow:visible!important}.a4-measure-row>*{overflow:visible!important}.a4-measure-row>b{font-size:5.25pt!important;line-height:1.28!important;white-space:normal!important}.a4-measure-row>input{line-height:1.2!important}.a4-measure-row>span,.a4-measure-row>span input{line-height:1.2!important}
        .a4-extra-data{height:36mm!important;margin-bottom:2mm!important;overflow:visible!important}.a4-extra-card{overflow:visible!important}.a4-extra-card h3{height:8mm!important;padding:1.2mm 2.4mm!important;font-size:7.6pt!important;line-height:1.25!important}.a4-extra-card label{height:6.7mm!important;padding:0 2mm!important;font-size:6.4pt!important;line-height:1.25!important;overflow:visible!important}.a4-extra-card label input{height:4.8mm!important;line-height:1.2!important}.a4-extra-card.steering label{height:13mm!important;padding:1.5mm 2mm!important}.a4-extra-card.steering label input{height:6.5mm!important;margin-top:.7mm!important}.steering-status{display:flex!important;align-items:center!important;justify-content:center!important;min-height:8mm!important;margin:2mm 3mm 0!important;padding:1.5mm 1mm!important;line-height:1.2!important;overflow:visible!important}.a4-report-footer{height:33mm!important}.a4-report-footer textarea{line-height:1.35!important;overflow:hidden!important}
        .import-measure-row{grid-template-columns:1.45fr .7fr .7fr 1.15fr .7fr .7fr!important}.import-measure-row.single>input:nth-of-type(1){grid-column:2/4}.import-measure-row.single>span{grid-column:4}.import-measure-row.single>input:nth-of-type(2){grid-column:5/7}.import-measure-row.heading{background:#fff!important;color:#111!important;border-bottom:3px solid #e31b23}.import-measure-row.heading>*{display:flex;align-items:center;justify-content:center;text-align:center;font-size:11px}
        /* V22: visualização ampliada na tela e tipografia mais legível nos eixos. */
        .a4-axis-section h2{font-size:10.8pt!important}.a4-angle-strip small{font-size:6.1pt!important}.a4-angle-strip b{font-size:8.7pt!important}.a4-toe-values span{font-size:6.1pt!important}.a4-toe-values b{font-size:8pt!important}.a4-measure-head>b{font-size:5.9pt!important}.a4-measure-head>span strong{font-size:5.35pt!important}.a4-measure-head>span i{font-size:5.2pt!important}.a4-measure-row>b{font-size:5.8pt!important}.a4-measure-row>input{font-size:6.75pt!important}.a4-measure-row>span{font-size:5.15pt!important}.a4-measure-row>span input{font-size:5.45pt!important}
        .next-alignment-rule{grid-column:1/-1;color:#475467;font-size:5.7pt;font-weight:800;line-height:1.2;text-align:center}.a4-report-footer>div{grid-template-rows:auto auto 1fr!important}.a4-report-footer>div label{align-self:end}@media screen{.geometry-technician-required input,.data-tech input{border:2px solid #e31b23!important;background:#fff3a8!important;box-shadow:0 0 0 2px #fff inset}.geometry-technician-required{color:#b42318!important}.data-tech small{color:#b42318!important}}
        @media screen and (min-width:1300px){.geometry-a4-sheet{zoom:1.3}}
        @media screen and (min-width:1600px){.geometry-a4-sheet{zoom:1.42}}
        @media print{.geometry-a4-sheet{zoom:1!important}}
        @media print{html,body{width:210mm!important;height:297mm!important;margin:0!important;padding:0!important;overflow:visible!important}body.print-geometry-report *{visibility:hidden!important}body.print-geometry-report .geometry-report-page{position:static!important;inset:auto!important;margin:0!important;padding:0!important;transform:none!important}body.print-geometry-report .geometry-template-sheet,body.print-geometry-report .geometry-template-sheet *{visibility:visible!important}body.print-geometry-report .geometry-template-sheet{position:fixed!important;left:0!important;top:0!important;width:210mm!important;max-width:none!important;height:297mm!important;min-height:0!important;margin:0!important;padding:5mm!important;box-shadow:none!important;transform:none!important;overflow:hidden!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}body.print-geometry-report .geometry-template-sheet .a4-report-header{display:grid!important;position:static!important;top:auto!important;z-index:auto!important;padding:0!important}body.print-geometry-report .geometry-template-sheet input,body.print-geometry-report .geometry-template-sheet textarea{outline:0!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}body.print-geometry-report .geometry-entry-sheet{display:none!important}@page{size:A4 portrait;margin:0}}
      `}</style>
    </div>
  );
}
function Reports({
  data,
  user,
  initialMode,
  initialQuoteScope = "todos",
  whatsOnly = false,
  backToWhats,
  open,
  edit,
  remove,
  updateQuoteFollowUp,
  onSetWorkshopPosition,
  scheduleQuote,
  message,
}: any) {
  const [query, setQuery] = useState(""),
    [filter, setFilter] = useState("todos"),
    [printRow, setPrintRow] = useState<Appt | null>(null),
    [reportMode, setReportMode] = useState<
      "registros" | "semana" | "amanha" | "abertos" | "andamento"
    >(
      initialMode === "abertos" || initialMode === "andamento"
        ? initialMode
        : "registros",
    ),
    [weekDate, setWeekDate] = useState(iso(new Date())),
    [summaryPeriod, setSummaryPeriod] = useState<"week" | "month" | "day" | "custom">("week"),
    [summaryMonth, setSummaryMonth] = useState(iso(new Date()).slice(0, 7)),
    [summaryFrom, setSummaryFrom] = useState(""),
    [summaryTo, setSummaryTo] = useState(iso(new Date())),
    [reminderDayDrafts, setReminderDayDrafts] = useState<
      Record<number, number>
    >({}),
    [quotePrintRange, setQuotePrintRange] = useState<
      "current" | "month" | "period"
    >("current"),
    [quotePrintMonth, setQuotePrintMonth] = useState(
      iso(new Date()).slice(0, 7),
    ),
    [quotePrintFrom, setQuotePrintFrom] = useState(""),
    [quotePrintTo, setQuotePrintTo] = useState(iso(new Date())),
    [quoteSummary, setQuoteSummary] = useState<Appt | null>(null),
    [quoteScope, setQuoteScope] = useState<"todos" | "whatsapp">(initialQuoteScope),
    [quoteSearch, setQuoteSearch] = useState(""),
    [scheduleTarget, setScheduleTarget] = useState<Appt | null>(null),
    [scheduleDate, setScheduleDate] = useState(iso(new Date())),
    [scheduleTime, setScheduleTime] = useState("");
  useEffect(() => {
    if (initialQuoteScope === "whatsapp") setQuoteScope("whatsapp");
  }, [initialQuoteScope]);
  const hasAgendaLink = (quote: Appt) =>
    hasLinkedAgendaAppointment(quote, data as Appt[]);
  const agendaLink = (quote: Appt) =>
    linkedAgendaAppointment(quote, data as Appt[]);
  const isClissia =
    user?.username?.toLocaleLowerCase("pt-BR") === "clissia" ||
    user?.displayName?.toLocaleLowerCase("pt-BR") === "clissia";
  const category = (a: Appt) =>
    a.quoteFollowUpDecision === "declined"
      ? "Cliente desistiu"
      : a.quoteChannel === "whatsapp" && a.status === "avaliou"
        ? a.quoteSentAt
          ? "Orçamento WhatsApp enviado"
          : "Orçamento WhatsApp"
      : a.budget?.processStatus === "Finalizado"
      ? "Atendimento concluído"
      : a.type === "retorno"
        ? "Retorno"
        : a.type === "garantia"
          ? "Garantia"
          : a.type === "revisao"
            ? a.reviewWithService
              ? "Revisão 30 dias + serviço"
              : "Revisão 30 dias"
            : a.status === "servico"
              ? "Avaliação aprovada"
              : a.status === "avaliou"
                ? "Avaliação não aprovada"
                : a.status === "faltou"
                  ? "Faltou"
                  : "Agendado";
  const matches = (a: Appt) =>
    filter === "todos" ||
    (filter === "agendados" &&
      a.status === "agendado" &&
      a.type === "cliente") ||
    (filter === "aprovadas" &&
      a.status === "servico" &&
      a.type === "cliente") ||
    (filter === "nao_aprovadas" &&
      a.status === "avaliou" &&
      a.type === "cliente") ||
    (filter === "retornos" && a.type === "retorno") ||
    (filter === "garantias" && a.type === "garantia") ||
    (filter === "revisoes" && a.type === "revisao") ||
    (filter === "faltas" && a.status === "faltou");
  const rows = (data as Appt[])
    .filter((a) => !isEmployeeAbsence(a))
    .filter(matches)
    .filter((a) =>
      `${a.client} ${a.vehicle} ${a.plate} ${a.note} ${a.internalNote ?? ""}`
        .toLocaleLowerCase("pt-BR")
        .includes(query.toLocaleLowerCase("pt-BR")),
    )
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
  const chosen = new Date(weekDate + "T12:00:00"),
    monday = new Date(chosen),
    day = chosen.getDay();
  monday.setDate(chosen.getDate() - (day === 0 ? 6 : day - 1));
  const saturday = new Date(monday);
  saturday.setDate(monday.getDate() + 5);
  const summaryRange = (() => {
    if (summaryPeriod === "day") return { start: weekDate, end: weekDate };
    if (summaryPeriod === "month") {
      const start = `${summaryMonth}-01`;
      const last = new Date(`${summaryMonth}-01T12:00:00`);
      last.setMonth(last.getMonth() + 1, 0);
      return { start, end: iso(last) };
    }
    if (summaryPeriod === "custom") {
      const start = summaryFrom || weekDate;
      const end = summaryTo || start;
      return start <= end ? { start, end } : { start: end, end: start };
    }
    return { start: iso(monday), end: iso(saturday) };
  })();
  const summaryStart = new Date(`${summaryRange.start}T12:00:00`),
    summaryEnd = new Date(`${summaryRange.end}T12:00:00`),
    summaryPeriodLabel = summaryPeriod === "month"
      ? summaryStart.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
      : summaryPeriod === "day"
        ? summaryStart.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })
        : `${summaryStart.toLocaleDateString("pt-BR")} a ${summaryEnd.toLocaleDateString("pt-BR")}`;
  const weeklyRows = (data as Appt[]).filter(
    (a) => !isEmployeeAbsence(a) && a.date >= summaryRange.start && a.date <= summaryRange.end,
  );
  const isAlignmentAndBalanceAttendance = (appointment: Appt) => {
    const appointmentType = String(appointment.appointmentServiceType ?? "");
    if (["alinhamento_balanceamento", "alinhamento_balanceamento_montagem", "alinhamento_balanceamento_suspensao"].includes(appointmentType)) return true;
    const services = appointment.budget?.selectedServices ?? [];
    const hasAlignment = services.some((index: number) => [0, 1, 2].includes(index));
    const hasBalance = services.some((index: number) => [3, 4, 5].includes(index));
    const serviceNames = (appointment.budget?.manualServices ?? []).map((service: any) => String(service?.name ?? "")).join(" ").toLocaleLowerCase("pt-BR");
    return (hasAlignment || /alinhamento/.test(serviceNames)) && (hasBalance || /balanceamento/.test(serviceNames));
  };
  const weeklyMetrics = [
    ["Agendamentos", weeklyRows.length],
    ["Avaliações realizadas", weeklyRows.filter((a) => a.evaluation).length],
    ["Orçamentos enviados", weeklyRows.filter((a) => a.quoteSentAt).length],
    [
      "Orçamentos aprovados",
      weeklyRows.filter((a) => a.status === "servico").length,
    ],
    [
      "Não aprovados / em aberto",
      weeklyRows.filter(
        (a) =>
          a.status === "avaliou" &&
          a.type === "cliente" &&
          a.quoteFollowUpDecision !== "declined" &&
          !a.serviceAppointmentId &&
          a.budget?.processStatus !== "Finalizado",
      ).length,
    ],
    [
      "Serviços concluídos",
      weeklyRows.filter((a) => a.budget?.processStatus === "Finalizado").length,
    ],
    ["Faltas", weeklyRows.filter((a) => a.status === "faltou").length],
    ["Retornos", weeklyRows.filter((a) => a.type === "retorno").length],
    ["Garantias", weeklyRows.filter((a) => a.type === "garantia").length],
    ["Revisões 30 dias", weeklyRows.filter((a) => a.type === "revisao").length],
  ];
  const weeklyDashboard = {
    appointments: weeklyRows.length,
    attended: weeklyRows.filter((a) => a.status !== "faltou").length,
    evaluated: weeklyRows.filter((a) => !!a.evaluation).length,
    approved: weeklyRows.filter((a) => a.status === "servico" || a.budget?.processStatus === "Finalizado").length,
    notApproved: weeklyRows.filter(
      (a) =>
        a.status === "avaliou" &&
        a.type === "cliente" &&
        a.quoteFollowUpDecision !== "declined" &&
        !a.serviceAppointmentId &&
        a.budget?.processStatus !== "Finalizado",
    ).length,
    completed: weeklyRows.filter((a) => a.budget?.processStatus === "Finalizado").length,
    missed: weeklyRows.filter((a) => a.status === "faltou").length,
  };
  const weeklyDayBars = Array.from({ length: Math.max(1, Math.round((summaryEnd.getTime() - summaryStart.getTime()) / 86400000) + 1) }, (_, index) => {
    const date = new Date(summaryStart);
    date.setDate(summaryStart.getDate() + index);
    const dateIso = iso(date);
    return {
      label: date.toLocaleDateString("pt-BR", { weekday: "short" }).replace(".", ""),
      day: String(date.getDate()).padStart(2, "0"),
      total: weeklyRows.filter((appointment) => appointment.date === dateIso).length,
      completed: weeklyRows.filter(
        (appointment) => appointment.date === dateIso && appointment.budget?.processStatus === "Finalizado",
      ).length,
    };
  });
  const weeklyMaxDayTotal = Math.max(1, ...weeklyDayBars.map((item) => item.total));
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const tomorrowIso = iso(tomorrow);
  const tomorrowRows = (data as Appt[])
    .filter((a) => !isEmployeeAbsence(a) && a.date === tomorrowIso)
    .sort((a, b) => a.time.localeCompare(b.time));
  const tomorrowMessage = [
    `*AGENDA MONOCENTER - ${tomorrow.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    }).toUpperCase()}*`,
    "",
    ...(tomorrowRows.length
      ? tomorrowRows.map((a) =>
          [
            `*${a.time} - ${a.client}*`,
            `${a.vehicle || "Veículo não informado"}${a.plate ? ` - ${a.plate}` : ""}`,
            `Situação: ${category(a)}${a.inProgress ? " - veículo na oficina" : ""}`,
            a.note ? `Relato do cliente: ${a.note}` : "",
            a.internalNote ? `Observação interna: ${a.internalNote}` : "",
          ].filter(Boolean).join("\n"),
        )
      : ["Nenhum agendamento para amanhã."]),
  ].join("\n\n");
  const openQuotes = (data as Appt[])
    .filter(
      (a) =>
        a.type === "cliente" &&
        a.status === "avaliou" &&
        a.quoteFollowUpDecision !== "declined" &&
        !a.serviceAppointmentId &&
        a.budget?.processStatus !== "Finalizado",
    )
    .sort((a, b) => {
      const aReminder = a.quoteFollowUpDueDate || "9999-12-31",
        bReminder = b.quoteFollowUpDueDate || "9999-12-31";
      return (
        aReminder.localeCompare(bReminder) ||
        `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
      );
    });
  const declinedQuotes = (data as Appt[])
    .filter(
      (a) =>
        a.type === "cliente" &&
        a.status === "avaliou" &&
        a.quoteFollowUpDecision === "declined" &&
        !a.serviceAppointmentId &&
        a.budget?.processStatus !== "Finalizado",
    )
    .sort((a, b) =>
      String(b.quoteFollowUpUpdatedAt || b.date).localeCompare(
        String(a.quoteFollowUpUpdatedAt || a.date),
      ),
    );
  const dueQuoteReminders = openQuotes.filter(
    (appointment) =>
      !!appointment.quoteFollowUpDueDate &&
      appointment.quoteFollowUpDueDate <= iso(new Date()),
  ).length;
  const whatsQuoteRecords = (data as Appt[])
      .filter((appointment) => appointment.quoteChannel === "whatsapp")
      .sort((first, second) =>
        `${second.date} ${second.time}`.localeCompare(`${first.date} ${first.time}`),
      ),
    scopedOpenQuotes =
      quoteScope === "whatsapp" ? whatsQuoteRecords : openQuotes,
    visibleOpenQuotes = scopedOpenQuotes.filter((appointment) =>
      `${appointment.client} ${appointment.vehicle} ${appointment.plate} ${appointment.phone}`
        .toLocaleLowerCase("pt-BR")
        .includes(quoteSearch.toLocaleLowerCase("pt-BR")),
    ),
    scopedDueQuoteReminders = visibleOpenQuotes.filter(
      (appointment) =>
        !!appointment.quoteFollowUpDueDate &&
        appointment.quoteFollowUpDueDate <= iso(new Date()),
    ).length;
  const currentQuoteMonth = iso(new Date()).slice(0, 7),
    printableOpenQuotes = visibleOpenQuotes.filter((appointment) => {
      if (quotePrintRange === "current")
        return appointment.date.startsWith(currentQuoteMonth);
      if (quotePrintRange === "month")
        return appointment.date.startsWith(quotePrintMonth);
      return (
        (!quotePrintFrom || appointment.date >= quotePrintFrom) &&
        (!quotePrintTo || appointment.date <= quotePrintTo)
      );
    }),
    quotePrintPeriodLabel =
      quotePrintRange === "current"
        ? new Date(`${currentQuoteMonth}-01T12:00:00`).toLocaleDateString(
            "pt-BR",
            { month: "long", year: "numeric" },
          )
        : quotePrintRange === "month"
          ? new Date(`${quotePrintMonth}-01T12:00:00`).toLocaleDateString(
              "pt-BR",
              { month: "long", year: "numeric" },
            )
          : `${quotePrintFrom ? new Date(`${quotePrintFrom}T12:00:00`).toLocaleDateString("pt-BR") : "início"} a ${quotePrintTo ? new Date(`${quotePrintTo}T12:00:00`).toLocaleDateString("pt-BR") : "hoje"}`;
  const quoteSummaryParts = (quoteSummary?.budget?.parts ?? []).filter(
      (part: any) => String(part?.item ?? part?.name ?? "").trim(),
    ),
    quoteSummaryServices = quoteSummary
      ? [
          ...(quoteSummary.budget?.selectedServices ?? []).map(
            (index: number) => ({
              name: SERVICES[index]?.[0] ?? "Serviço",
              qty: quoteSummary.budget?.serviceQty?.[index] ?? 1,
              value:
                servicePrice(
                  index,
                  quoteSummary.budget?.servicePrices,
                  quoteSummary.budget?.serviceCourtesy,
                ) *
                (quoteSummary.budget?.serviceQty?.[index] ?? 1),
            }),
          ),
          ...(quoteSummary.budget?.manualServices ?? [])
            .filter((service: any) => String(service?.name ?? "").trim())
            .map((service: any) => ({
              name: service.name,
              qty: Number(service.qty) || 1,
              value: (Number(service.qty) || 1) * (Number(service.value) || 0),
            })),
        ]
      : [],
    quoteSummaryFindings = quoteSummary
      ? [...ITEMS, ...(quoteSummary.evaluation?.custom ?? [])]
          .map((name, index) => ({
            name,
            state: quoteSummary.evaluation?.status?.[index + 1],
            note: quoteSummary.evaluation?.notes?.[index + 1],
            quoted: !!quoteSummary.evaluation?.quoteItems?.[index + 1],
          }))
          .filter((item) => item.state || item.note || item.quoted)
      : [],
    quoteSummaryPartsTotal = quoteSummaryParts.reduce(
      (total: number, part: any) =>
        total + (Number(part.qty) || 1) * saleOf(part, 5),
      0,
    ),
    quoteSummaryServicesTotal = quoteSummaryServices.reduce(
      (total: number, service: any) => total + (Number(service.value) || 0),
      0,
    ),
    quoteSummaryTotal = quoteSummaryPartsTotal + quoteSummaryServicesTotal;
  const quoteBudgetTotals = (appointment: Appt) => {
    const budget: any = appointment.budget ?? {},
      totals = {
        parts: 0,
        tires: 0,
        labor: 0,
        gabaritagem: 0,
        hasParts: false,
        hasTires: false,
        hasLabor: false,
        hasGabaritagem: false,
      };
    (budget.parts ?? []).forEach((part: any) => {
      if (!String(part?.item ?? part?.name ?? "").trim() || Number(part.qty) <= 0)
        return;
      const value = (Number(part.qty) || 0) * saleOf(part, 5);
      if (isTirePart(part)) {
        totals.tires += value;
        totals.hasTires = true;
      } else {
        totals.parts += value;
        totals.hasParts = true;
      }
    });
    (budget.selectedServices ?? []).forEach((index: number) => {
      const value =
        (Number(budget.serviceQty?.[index]) || 1) *
        servicePrice(index, budget.servicePrices, budget.serviceCourtesy);
      if (SERVICE_GROUPS[4].indexes.includes(index)) {
        totals.gabaritagem += value;
        totals.hasGabaritagem = true;
      } else {
        totals.labor += value;
        totals.hasLabor = true;
      }
    });
    (budget.manualServices ?? [])
      .filter((service: any) => String(service?.name ?? "").trim())
      .forEach((service: any) => {
        const value =
          (Number(service.qty) || 1) * (Number(service.value) || 0);
        if (isGabaritagemManualService(service)) {
          totals.gabaritagem += value;
          totals.hasGabaritagem = true;
        } else {
          totals.labor += value;
          totals.hasLabor = true;
        }
      });
    return {
      ...totals,
      total: totals.parts + totals.tires + totals.labor + totals.gabaritagem,
    };
  };
  const reminderDaysFor = (appointment: Appt) =>
      reminderDayDrafts[appointment.id] ??
      appointment.quoteFollowUpDays ??
      3,
    reminderDateFromToday = (days: number) => {
      const date = new Date();
      date.setHours(12, 0, 0, 0);
      date.setDate(date.getDate() + Math.max(1, Math.min(90, days)));
      return iso(date);
    },
    scheduleQuoteReminder = (appointment: Appt) => {
      const days = Math.max(
        1,
        Math.min(90, Number(reminderDaysFor(appointment)) || 3),
      );
      updateQuoteFollowUp(appointment.id, {
        quoteFollowUpDays: days,
        quoteFollowUpDueDate: reminderDateFromToday(days),
        quoteFollowUpDecision: "message",
      });
    },
    prepareQuoteFollowUp = (appointment: Appt) => {
      const days = Math.max(
        1,
        Math.min(90, Number(reminderDaysFor(appointment)) || 3),
      );
      updateQuoteFollowUp(appointment.id, {
        quoteFollowUpDays: days,
        quoteFollowUpDueDate: reminderDateFromToday(days),
        quoteFollowUpDecision: "message",
        quoteFollowUpPreparedBy: user.displayName,
        quoteFollowUpPreparedAt: new Date().toISOString(),
      });
      message(
        `Olá, ${appointment.client}! Tudo bem? Gostaríamos de saber se deseja dar continuidade ao orçamento da Monocenter para o veículo ${appointment.vehicle || ""}${appointment.plate ? `, placa ${appointment.plate}` : ""}. Podemos ajudar com o agendamento?`,
        appointment.phone || "",
        appointment,
      );
    };
  const inProgress = (data as Appt[])
    .filter(
      (a) =>
        (a.inProgress ||
          (a.type === "revisao" && a.reviewWithService && !!a.review && a.inProgress)) &&
        !isEmployeeAbsence(a) &&
        a.budget?.processStatus !== "Finalizado",
    )
    .sort((a, b) => `${b.date} ${b.time}`.localeCompare(`${a.date} ${a.time}`));
  const workshopPositionOwners = new Map(
    inProgress
      .filter((appointment) => appointment.workshopPosition)
      .map((appointment) => [appointment.workshopPosition, appointment.id]),
  );
  const print = (a: Appt) => {
    setPrintRow(a);
    document.body.classList.add("print-report");
    setTimeout(() => window.print(), 50);
    setTimeout(() => document.body.classList.remove("print-report"), 600);
  };
  const evaluatedItems = printRow
    ? [...ITEMS, ...(printRow.evaluation?.custom ?? [])]
        .map((name, i) => ({
          name,
          state: printRow.evaluation?.status?.[i + 1] ?? "",
        }))
        .filter((x) => x.state)
    : [];
  const stateLabel = (s: string) =>
    s === "g"
      ? "Bom estado"
      : s === "y"
        ? "Atenção"
        : s === "r"
          ? "Troca urgente"
          : "Não avaliado";
  return (
    <section
      className={`page reports-page${initialMode === "andamento" ? " workshop-page" : ""}`}
    >
      <div className="report-screen">
        {initialMode !== "andamento" && initialMode !== "abertos" && !whatsOnly && (
          <div className="management-report-tabs">
          <button
            className={reportMode === "registros" ? "active" : ""}
            onClick={() => setReportMode("registros")}
          >
            Registros
          </button>
          {isClissia && (
            <button
              className={reportMode === "semana" ? "active" : ""}
              onClick={() => setReportMode("semana")}
            >
              Resumo semanal
            </button>
          )}
          <button
            className={reportMode === "amanha" ? "active" : ""}
            onClick={() => setReportMode("amanha")}
          >
            Agenda de amanhã
          </button>
          <button
            className={reportMode === "abertos" ? "active" : ""}
            onClick={() => setReportMode("abertos")}
          >
            Orçamentos em aberto
            {dueQuoteReminders > 0
              ? ` · ${dueQuoteReminders} ${dueQuoteReminders === 1 ? "lembrete" : "lembretes"}`
              : ""}
          </button>
          <button
            className={reportMode === "andamento" ? "active" : ""}
            onClick={() => setReportMode("andamento")}
          >
            Veículos em andamento
          </button>
          </div>
        )}
        {isClissia && reportMode === "semana" && (
          <div className="management-report-panel weekly-report-panel">
            <div className="management-report-head">
              <span>
                <h2>Resumo da agenda</h2>
                <p>{summaryPeriodLabel}</p>
              </span>
              <label>
                Período do resumo
                <select value={summaryPeriod} onChange={(e) => setSummaryPeriod(e.target.value as "week" | "month" | "day" | "custom")}>
                  <option value="week">Semana</option>
                  <option value="month">Mês</option>
                  <option value="day">Dia</option>
                  <option value="custom">Data inicial e final</option>
                </select>
              </label>
              {summaryPeriod === "month" ? <label>
                Escolher o mês
                <input type="month" value={summaryMonth} onChange={(e) => setSummaryMonth(e.target.value)} />
              </label> : summaryPeriod === "custom" ? <>
                <label>Data inicial<input type="date" value={summaryFrom} onChange={(e) => setSummaryFrom(e.target.value)} /></label>
                <label>Data final<input type="date" value={summaryTo} onChange={(e) => setSummaryTo(e.target.value)} /></label>
              </> : <label>
                {summaryPeriod === "day" ? "Escolher o dia" : "Escolher uma data da semana"}
                <input
                  type="date"
                  value={weekDate}
                  onChange={(e) => setWeekDate(e.target.value)}
                />
              </label>}
              <button
                onClick={() => {
                  printWithTemporaryPage("print-weekly", "size:A4 landscape;margin:10mm", 50);
                }}
              >
                Imprimir resumo
              </button>
            </div>
            <style>{`
              .weekly-report-panel{max-width:1120px}.weekly-dashboard{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr);gap:16px;margin-top:16px}.weekly-kpis{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;min-width:0}.weekly-kpi{min-height:94px;padding:14px;border:1px solid #d8e0e8;border-radius:11px;background:#fff;box-shadow:0 4px 12px #0f172a0a}.weekly-kpi b{display:block;font-size:28px;line-height:1;color:#111d2b}.weekly-kpi span{display:block;margin-top:8px;color:#536477;font-size:12px;font-weight:800;line-height:1.2;overflow-wrap:anywhere}.weekly-kpi.approved{border-top:5px solid #168b4b}.weekly-kpi.open{border-top:5px solid #d39c00}.weekly-kpi.completed{border-top:5px solid #1d78a8}.weekly-kpi.missed{border-top:5px solid #d71920}.weekly-kpi.alignment{border-top:5px solid #0f7f83}.weekly-chart,.weekly-followup{min-width:0;padding:16px;border:1px solid #d8e0e8;border-radius:11px;background:#fff}.weekly-chart h3,.weekly-followup h3{margin:0 0 12px;color:#111d2b;font-size:15px}.weekly-chart-scroll{min-width:0;max-width:100%;overflow-x:auto}.weekly-bars{display:grid;grid-template-columns:repeat(var(--days),42px);align-items:end;gap:10px;min-width:max-content;height:172px;padding-top:10px;border-bottom:1px solid #cad4df}.weekly-bar{display:grid;grid-template-rows:20px 1fr auto;align-items:end;min-width:0;height:100%;text-align:center}.weekly-bar b{font-size:13px}.weekly-bar i{display:block;width:100%;min-height:6px;border-radius:7px 7px 0 0;background:#1d78a8}.weekly-bar i.done{background:#168b4b}.weekly-bar span{padding-top:7px;color:#5d6b7b;font-size:11px;font-weight:900;text-transform:capitalize}.weekly-followup{display:grid;align-content:start;gap:10px}.weekly-followup>div{display:flex;justify-content:space-between;gap:12px;padding:10px 0;border-bottom:1px solid #e1e7ee;font-size:13px}.weekly-followup>div:last-child{border:0}.weekly-followup span{color:#536477;font-weight:800}.weekly-followup b{color:#111d2b}.weekly-note{margin:14px 0 0;padding:11px 14px;border-radius:9px;background:#f3f6f9;color:#526274;font-size:12px;font-weight:700}.weekly-note b{color:#111d2b}@media(max-width:850px){.weekly-dashboard{grid-template-columns:1fr}.weekly-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}}@media print{body.print-weekly .app>aside,body.print-weekly main>header,body.print-weekly .management-report-tabs,body.print-weekly .weekly-report-panel .management-report-head label,body.print-weekly .weekly-report-panel .management-report-head button{display:none!important}body.print-weekly .reports-page{padding:0!important;background:#fff!important}body.print-weekly .report-screen>*:not(.weekly-report-panel):not(style){display:none!important}body.print-weekly .weekly-report-panel{max-width:none!important;margin:0!important;padding:0!important;border:0!important;box-shadow:none!important}.weekly-dashboard{grid-template-columns:minmax(0,1.15fr) minmax(0,.85fr)!important;gap:10px!important}.weekly-kpi{min-height:68px!important;padding:9px!important}.weekly-kpi b{font-size:21px!important}.weekly-kpi span{margin-top:5px!important;font-size:9px!important}.weekly-chart,.weekly-followup{padding:10px!important}.weekly-bars{height:110px!important}.weekly-note{margin-top:10px!important;font-size:9px!important}@page{size:A4 landscape;margin:10mm}}
            `}</style>
            <div className="weekly-dashboard">
              <section className="weekly-kpis" aria-label="Indicadores da semana">
                <div className="weekly-kpi"><b>{weeklyDashboard.appointments}</b><span>Atendimentos agendados</span></div>
                <div className="weekly-kpi"><b>{weeklyDashboard.attended}</b><span>Clientes atendidos</span></div>
                <div className="weekly-kpi"><b>{weeklyDashboard.evaluated}</b><span>Avaliações realizadas</span></div>
                <div className="weekly-kpi approved"><b>{weeklyDashboard.approved}</b><span>Orçamentos aprovados</span></div>
                <div className="weekly-kpi open"><b>{weeklyDashboard.notApproved}</b><span>Não aprovados / em aberto</span></div>
                <div className="weekly-kpi completed"><b>{weeklyDashboard.completed}</b><span>Serviços concluídos</span></div>
                <div className="weekly-kpi missed"><b>{weeklyDashboard.missed}</b><span>Faltas</span></div>
                <div className="weekly-kpi"><b>{weeklyRows.filter((a) => a.type === "retorno" || a.type === "garantia" || a.type === "revisao").length}</b><span>Retornos, garantias e revisões</span></div>
                <div className="weekly-kpi alignment"><b>{weeklyRows.filter(isAlignmentAndBalanceAttendance).length}</b><span>Alinhamento e balanceamento</span></div>
              </section>
              <section className="weekly-chart">
                <h3>Atendimentos por dia</h3>
                <div className="weekly-chart-scroll"><div className="weekly-bars" style={{"--days": weeklyDayBars.length} as CSSProperties}>
                  {weeklyDayBars.map((item) => <div className="weekly-bar" key={item.day}><b>{item.total}</b><i className={item.completed ? "done" : ""} style={{height:`${Math.max(6, Math.round((item.total / weeklyMaxDayTotal) * 100))}%`}}/><span>{item.label} {item.day}</span></div>)}
                </div></div>
              </section>
              <section className="weekly-followup">
                <h3>Pontos de acompanhamento</h3>
                <div><span>Orçamentos enviados</span><b>{weeklyRows.filter((a) => a.quoteSentAt).length}</b></div>
                <div><span>Orçamentos em aberto</span><b>{weeklyDashboard.notApproved}</b></div>
                <div><span>Retornos</span><b>{weeklyRows.filter((a) => a.type === "retorno").length}</b></div>
                <div><span>Garantias</span><b>{weeklyRows.filter((a) => a.type === "garantia").length}</b></div>
                <div><span>Revisões de 30 dias</span><b>{weeklyRows.filter((a) => a.type === "revisao").length}</b></div>
                <div><span>Alinhamento e balanceamento</span><b>{weeklyRows.filter(isAlignmentAndBalanceAttendance).length}</b></div>
              </section>
            </div>
            <p className="weekly-note"><b>Resumo visual:</b> escolha semana, mês, dia ou informe uma data inicial e final. A relação detalhada continua em <b>Registros</b>.</p>
          </div>
        )}
        {reportMode === "amanha" && (
          <div className="management-report-panel tomorrow-agenda-panel">
            <div className="management-report-head">
              <span>
                <h2>Agenda do dia seguinte</h2>
                <p>
                  {tomorrow.toLocaleDateString("pt-BR", {
                    weekday: "long",
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  })} · {tomorrowRows.length} {tomorrowRows.length === 1 ? "registro" : "registros"}
                </p>
              </span>
              <button className="wa" onClick={() => message(tomorrowMessage)}>
                Copiar para WhatsApp
              </button>
            </div>
            <div className="tomorrow-agenda-list">
              {tomorrowRows.length ? (
                tomorrowRows.map((a) => (
                  <article key={a.id}>
                    <time>{a.time}</time>
                    <span>
                      <b>{a.client}</b>
                      <small>{a.vehicle || "Veículo não informado"} · {a.plate || "Sem placa"}</small>
                      {a.note && <small>Relato do cliente: {a.note}</small>}
                      {a.internalNote && (
                        <small className="tomorrow-internal-note">
                          Observação interna: {a.internalNote}
                        </small>
                      )}
                    </span>
                    <strong>{category(a)}</strong>
                  </article>
                ))
              ) : (
                <p>Nenhum agendamento para amanhã.</p>
              )}
            </div>
          </div>
        )}
        {reportMode === "abertos" && (
          <>
          <div className="open-quotes-print-sheet" aria-hidden="true">
            <div className="open-quotes-print-header">
              <span><b>MONOCENTER</b><small>Alinhamento Técnico</small></span>
              <div>
                <h1>{quoteScope === "whatsapp" ? "Orçamentos Whats" : "Orçamentos em aberto"}</h1>
                <p>{quotePrintPeriodLabel} · Emitido em {new Date().toLocaleDateString("pt-BR")}</p>
                <strong className="open-quotes-print-total">
                  Quantidade: {printableOpenQuotes.length} {printableOpenQuotes.length === 1 ? "orçamento" : "orçamentos"}
                </strong>
              </div>
            </div>
            <table>
              <thead><tr><th>Cliente / contato</th><th>Veículo</th><th>Entrada</th><th>Valores do orçamento</th><th>Lembrete</th><th>Situação</th></tr></thead>
              <tbody>{printableOpenQuotes.map((a) => {
                const reminderDue = !!a.quoteFollowUpDueDate && a.quoteFollowUpDueDate <= iso(new Date()),
                  budgetTotals = quoteBudgetTotals(a),
                  printPartValues = [
                    budgetTotals.hasParts ? `Peças: ${brl(budgetTotals.parts)}` : "",
                    budgetTotals.hasTires ? `Pneus: ${brl(budgetTotals.tires)}` : "",
                  ].filter(Boolean),
                  printServiceValues = [
                    budgetTotals.hasLabor ? `Mão de obra: ${brl(budgetTotals.labor)}` : "",
                    budgetTotals.hasGabaritagem ? `Gabaritagem: ${brl(budgetTotals.gabaritagem)}` : "",
                  ].filter(Boolean);
                return <tr key={`print-${a.id}`}>
                  <td><b>{a.client}</b><small>{a.phone || "Contato não informado"}</small></td>
                  <td><b>{a.vehicle || "Veículo não informado"}</b><small>{a.plate || "Sem placa"}</small></td>
                  <td>{new Date(`${a.date}T12:00:00`).toLocaleDateString("pt-BR")}</td>
                  <td className="open-quote-print-values"><b>Total: {brl(budgetTotals.total)}</b>{printPartValues.length > 0 && <small>{printPartValues.join(" · ")}</small>}{printServiceValues.length > 0 && <small>{printServiceValues.join(" · ")}</small>}{!printPartValues.length && !printServiceValues.length && <small>Valores ainda não preenchidos</small>}</td>
                  <td className={reminderDue ? "due" : ""}>{a.quoteFollowUpDueDate ? new Date(`${a.quoteFollowUpDueDate}T12:00:00`).toLocaleDateString("pt-BR") : "Não programado"}</td>
                  <td>{a.quoteFollowUpDecision === "message" ? "Enviar mensagem" : "Aguardando retorno"}</td>
                </tr>;
              })}</tbody>
            </table>
          </div>
          <div className="management-report-panel open-quotes-panel">
            <style>{`
              .compact-quotes-wrap{overflow-x:auto;border:1px solid #d9e1ea;border-radius:10px;background:#fff}
              .compact-quotes-table{min-width:980px}
              .compact-quotes-head,.compact-quote-row{display:grid;grid-template-columns:minmax(210px,1.35fr) 120px minmax(175px,1.1fr) minmax(210px,1.25fr) minmax(225px,1.3fr) 210px;gap:10px;align-items:center}
              .compact-quotes-head{padding:8px 12px;background:#eef2f6;color:#526274;font-size:10px;font-weight:900;text-transform:uppercase}
              .compact-quote-row{min-height:72px;padding:8px 12px;border-top:1px solid #e4e9ef}
              .compact-quote-row:first-child{border-top:0}
              .compact-quote-client{display:grid;gap:2px;min-width:0}
              .compact-quote-client b{overflow:hidden;font-size:13px;text-overflow:ellipsis;white-space:nowrap}
              .compact-quote-client small,.compact-quote-age small,.compact-reminder small{color:#64748b;font-size:10px;line-height:1.25}
              .compact-quote-client .quote-scheduled{color:#08783b;font-weight:900}.compact-quote-client .quote-not-scheduled{color:#8a6200;font-weight:800}.compact-quote-client .quote-invalid-link{color:#b54708;font-weight:900}
              .compact-quote-values{display:grid;gap:2px;align-content:center;min-width:0}.compact-quote-values b{color:#0c4a6e;font-size:12px}.compact-quote-values small{color:#526274;font-size:10px;font-weight:800;line-height:1.22}.compact-quote-values .quote-budget-empty{color:#8a6200}
              .compact-quote-age,.compact-reminder{display:grid;gap:3px}
              .compact-reminder-control{display:flex;align-items:center;gap:5px}
              .compact-reminder-control input{width:56px!important;min-width:56px;padding:5px 6px;text-align:center}
              .compact-reminder-control button{padding:6px 8px;font-size:10px}
              .compact-reminder-exact{display:flex;align-items:center;gap:6px}.compact-reminder-exact input{width:136px!important;padding:5px 6px;font-size:10px}.compact-reminder-exact small{font-weight:800}
              .compact-reminder-date{font-weight:800}
              .compact-reminder-date.due{color:#c51d25}
              .compact-quote-decision{display:grid;gap:5px}
              .compact-quote-decision label{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:800;cursor:pointer}
              .compact-quote-decision input{width:15px;height:15px;margin:0}
              .compact-quote-actions{display:flex;justify-content:flex-end;gap:6px;flex-wrap:wrap}
              .compact-quote-actions button{padding:7px 9px;font-size:10px;white-space:nowrap}
              .compact-quote-actions .wa{background:#16864b;color:#fff}
              .compact-quote-actions .danger{border-color:#d71920;background:#fff1f2;color:#a3131c}
              .declined-quotes{margin-top:12px;border:1px solid #f1c0c3;border-radius:9px;background:#fff7f7}
              .declined-quotes summary{padding:10px 12px;color:#a3131c;font-size:12px;font-weight:900;cursor:pointer}
              .declined-quote-row{display:grid;grid-template-columns:1fr auto;gap:12px;align-items:center;padding:8px 12px;border-top:1px solid #f1d4d6;font-size:11px}
              .declined-quote-row span{display:grid;gap:2px}.declined-quote-row small{color:#64748b}
              .declined-quote-row button{padding:6px 9px;font-size:10px}
              .app.dark .compact-quotes-wrap,.app.dark .compact-quote-row{background:#111c29}.app.dark .compact-quotes-head{background:#1c2938}.app.dark .declined-quotes{background:#36191c}
              .open-quotes-print-sheet{display:none}.open-quotes-reminder-alert{margin:0 0 12px;padding:10px 12px;border:1px solid #efb2b6;border-radius:9px;background:#fff0f1;color:#a3131c;font-size:12px;font-weight:900}.quote-print-controls{display:flex;align-items:flex-end;flex-wrap:wrap;gap:8px;margin:0 0 12px;padding:10px;border:1px solid #d8e0e8;border-radius:9px;background:#f8fafc}.quote-print-controls label{display:grid;gap:4px;color:#526274;font-size:10px;font-weight:900}.quote-print-controls select,.quote-print-controls input{min-width:145px;padding:8px;border:1px solid #aeb9c7;border-radius:7px;background:#fff}.quote-print-controls button{padding:9px 12px;background:#111d2b;color:#fff}.quote-print-count{align-self:center;color:#526274;font-size:11px;font-weight:800}
              .quote-scope-tabs{display:flex;align-items:end;flex-wrap:wrap;gap:8px;margin:0 0 12px;padding:10px;border:1px solid #d8e0e8;border-radius:9px;background:#f8fafc}.quote-scope-tabs button{padding:9px 12px;border:1px solid #9eb0c4;border-radius:7px;background:#fff;color:#223249;font-size:11px;font-weight:900}.quote-scope-tabs button.active{border-color:#16864b;background:#e7f7ee;color:#08783b}.quote-scope-tabs label{display:grid;gap:4px;min-width:min(100%,270px);margin-left:auto;color:#526274;font-size:10px;font-weight:900}.quote-scope-tabs input{min-width:250px;padding:8px;border:1px solid #aeb9c7;border-radius:7px;background:#fff}@media(max-width:650px){.quote-scope-tabs label{width:100%;margin-left:0}.quote-scope-tabs input{width:100%;min-width:0}}
              .quote-summary-backdrop{position:fixed;z-index:1200;inset:0;display:grid;place-items:center;padding:20px;background:#07111dcc}.quote-summary-modal{width:min(940px,96vw);max-height:92vh;overflow:auto;border-radius:15px;background:#fff;color:#111d2b;box-shadow:0 24px 80px #0008}.quote-summary-modal>header{position:sticky;z-index:2;top:0;display:flex;align-items:flex-start;justify-content:space-between;gap:16px;padding:16px 20px;border-bottom:5px solid #e31b23;background:#111d2b;color:#fff}.quote-summary-modal h2{margin:2px 0 3px;font-size:21px}.quote-summary-modal header small{color:#cbd5e1}.quote-summary-close{border:0;background:transparent!important;color:#fff!important;font-size:28px;line-height:1}.quote-summary-body{display:grid;gap:14px;padding:18px}.quote-summary-customer{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.quote-summary-customer span{display:grid;gap:3px;min-width:0;padding:10px;border:1px solid #d8e0e8;border-radius:8px;background:#f8fafc}.quote-summary-customer small{color:#64748b;font-size:9px;font-weight:900;text-transform:uppercase}.quote-summary-customer b{overflow-wrap:anywhere}.quote-summary-section{border:1px solid #d8e0e8;border-radius:10px;overflow:hidden}.quote-summary-section h3{display:flex;justify-content:space-between;gap:12px;margin:0;padding:10px 12px;background:#eef2f6;font-size:13px}.quote-summary-list{display:grid}.quote-summary-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;padding:9px 12px;border-top:1px solid #e4e9ef;font-size:12px}.quote-summary-row:first-child{border-top:0}.quote-summary-row span{display:grid;gap:2px}.quote-summary-row small{color:#64748b}.quote-summary-value{display:grid;justify-items:end;align-content:center;gap:2px;white-space:nowrap}.quote-summary-value small{font-size:9px}.quote-summary-state{align-self:center;border-radius:999px;padding:4px 8px;background:#eef2f6;font-size:9px;font-weight:900}.quote-summary-state.g{background:#e6f7ec;color:#08783b}.quote-summary-state.y{background:#fff8cf;color:#8a6200}.quote-summary-state.r{background:#ffe5e7;color:#b3131b}.quote-summary-total{display:flex;align-items:center;justify-content:space-between;gap:20px;padding:13px 15px;border-radius:10px;background:#111d2b;color:#fff}.quote-summary-total span{display:grid;gap:2px}.quote-summary-total small{color:#cbd5e1}.quote-summary-total strong{color:#5ee18c;font-size:23px}.quote-summary-notes{display:grid;grid-template-columns:1fr 1fr;gap:10px}.quote-summary-note{padding:11px;border:1px solid #d8e0e8;border-radius:9px;background:#fff}.quote-summary-note b{display:block;margin-bottom:5px;font-size:11px}.quote-summary-empty{margin:0;padding:12px;color:#64748b;font-size:12px}.quote-summary-footer{display:flex;justify-content:flex-end;padding:0 18px 18px}.quote-summary-footer button{padding:9px 14px;background:#111d2b;color:#fff}.app.dark .quote-summary-modal{background:#111c29;color:#fff}.app.dark .quote-summary-customer span,.app.dark .quote-summary-note{background:#172231}.app.dark .quote-summary-section h3{background:#1c2938}@media(max-width:700px){.quote-summary-customer{grid-template-columns:1fr 1fr}.quote-summary-notes{grid-template-columns:1fr}}
              @media print{html:has(body.print-open-quotes),body.print-open-quotes{width:297mm!important;min-height:210mm!important;height:auto!important;margin:0!important;padding:0!important;overflow:visible!important;background:#fff!important}body.print-open-quotes .app,body.print-open-quotes main,body.print-open-quotes .reports-page,body.print-open-quotes .report-screen{display:block!important;position:static!important;width:297mm!important;min-height:210mm!important;height:auto!important;margin:0!important;padding:0!important;overflow:visible!important;background:#fff!important}body.print-open-quotes .app>aside,body.print-open-quotes main>header{display:none!important}body.print-open-quotes .report-screen>*:not(.open-quotes-print-sheet):not(style){display:none!important}body.print-open-quotes *{visibility:hidden!important}body.print-open-quotes .open-quotes-print-sheet,body.print-open-quotes .open-quotes-print-sheet *{visibility:visible!important}body.print-open-quotes .open-quotes-print-sheet{display:block!important;position:relative!important;z-index:999999!important;inset:auto!important;width:297mm!important;min-height:210mm!important;height:auto!important;box-sizing:border-box;padding:7mm 8mm!important;background:#fff!important;color:#111!important;overflow:visible!important;-webkit-print-color-adjust:exact;print-color-adjust:exact}.open-quotes-print-header{display:grid;grid-template-columns:68mm 1fr;align-items:center;margin-bottom:4mm;border:1px solid #ced6df;border-bottom:2mm solid #e31b23;break-inside:avoid}.open-quotes-print-header>span{display:grid;box-sizing:border-box;min-width:0;padding:3.5mm 5mm;color:#e31b23;font-size:17pt;line-height:1.05;white-space:nowrap}.open-quotes-print-header>span b{display:block;letter-spacing:-.25mm}.open-quotes-print-header>span small{margin-top:1mm;color:#111;font-size:7pt}.open-quotes-print-header>div{padding:3mm 4mm;border-left:1px solid #ced6df}.open-quotes-print-header h1{margin:0;font-size:17pt}.open-quotes-print-header p{margin:1mm 0 0;color:#526274;font-size:7.5pt;text-transform:capitalize}.open-quotes-print-total{display:inline-block;margin-top:1.5mm;padding:1mm 2mm;border-radius:1mm;background:#e31b23!important;color:#fff!important;font-size:8pt}.open-quotes-print-sheet table{width:100%;border-collapse:collapse;font-size:6.8pt;table-layout:fixed;break-inside:auto;page-break-inside:auto}.open-quotes-print-sheet thead{display:table-header-group}.open-quotes-print-sheet tr{break-inside:avoid;page-break-inside:avoid}.open-quotes-print-sheet th{padding:1.6mm;background:#111d2b!important;color:#fff!important;text-align:left}.open-quotes-print-sheet th:nth-child(1){width:17%}.open-quotes-print-sheet th:nth-child(2){width:15%}.open-quotes-print-sheet th:nth-child(3){width:10%}.open-quotes-print-sheet th:nth-child(4){width:29%}.open-quotes-print-sheet th:nth-child(5){width:14%}.open-quotes-print-sheet th:nth-child(6){width:15%}.open-quotes-print-sheet td{padding:1.25mm 1.5mm;border:1px solid #d8e0e8;vertical-align:top;line-height:1.12}.open-quotes-print-sheet td b,.open-quotes-print-sheet td small{display:block}.open-quotes-print-sheet td small{margin-top:.35mm;color:#526274;font-size:5.9pt}.open-quotes-print-sheet .open-quote-print-values b{color:#0c4a6e;font-size:6.7pt}.open-quotes-print-sheet .open-quote-print-values small{line-height:1.15}.open-quotes-print-sheet td.due{background:#ffe5e7!important;color:#a3131c;font-weight:900}@page{size:A4 landscape;margin:0}}
            `}</style>
            <div className="management-report-head">
              <span>
                <h2>{quoteScope === "whatsapp" ? "Orçamentos Whats" : "Orçamentos em aberto"}</h2>
                <p>
                  {quoteScope === "whatsapp"
                    ? `${visibleOpenQuotes.length} orçamento${visibleOpenQuotes.length === 1 ? "" : "s"} cadastrado${visibleOpenQuotes.length === 1 ? "" : "s"} pela guia Whats`
                    : `${visibleOpenQuotes.length} aguardando retorno do cliente`}
                  {scopedDueQuoteReminders > 0
                    ? ` · ${scopedDueQuoteReminders} ${scopedDueQuoteReminders === 1 ? "lembrete vencido" : "lembretes vencidos"}`
                    : ""}
                </p>
              </span>
              {whatsOnly && <button type="button" onClick={backToWhats}>← Novo orçamento Whats</button>}
            </div>
            <div className="quote-scope-tabs" role="tablist" aria-label="Lista de orçamentos">
              {!whatsOnly && <><button className={quoteScope === "todos" ? "active" : ""} onClick={() => setQuoteScope("todos")}>Todos em aberto</button>
              <button className={quoteScope === "whatsapp" ? "active" : ""} onClick={() => setQuoteScope("whatsapp")}>Somente Orçamentos Whats</button></>}
              <label>Pesquisar orçamento Whats ou cliente
                <input value={quoteSearch} onChange={(event) => setQuoteSearch(event.target.value)} placeholder="Nome, placa, veículo ou WhatsApp" />
              </label>
            </div>
            <div className="quote-print-controls">
              <label>O que imprimir
                <select value={quotePrintRange} onChange={(event) => setQuotePrintRange(event.target.value as "current" | "month" | "period")}>
                  <option value="current">Mês atual</option>
                  <option value="month">Escolher mês</option>
                  <option value="period">Escolher período</option>
                </select>
              </label>
              {quotePrintRange === "month" && <label>Mês
                <input type="month" value={quotePrintMonth} onChange={(event) => setQuotePrintMonth(event.target.value)} />
              </label>}
              {quotePrintRange === "period" && <>
                <label>De<input type="date" value={quotePrintFrom} onChange={(event) => setQuotePrintFrom(event.target.value)} /></label>
                <label>Até<input type="date" value={quotePrintTo} onChange={(event) => setQuotePrintTo(event.target.value)} /></label>
              </>}
              <button className="print-open-quotes-button" onClick={() => {
                if (!printableOpenQuotes.length) return alert("Não há orçamentos em aberto no período escolhido.");
                printWithTemporaryPage("print-open-quotes", "size:A4 landscape;margin:0", 50);
              }}>Imprimir listagem</button>
              <span className="quote-print-count">{printableOpenQuotes.length} {printableOpenQuotes.length === 1 ? "orçamento" : "orçamentos"} no período</span>
            </div>
            {scopedDueQuoteReminders > 0 && <div className="open-quotes-reminder-alert">⚠ {scopedDueQuoteReminders} {scopedDueQuoteReminders === 1 ? "cliente precisa" : "clientes precisam"} de contato hoje.</div>}
            <div className="compact-quotes-wrap">
              <div className="compact-quotes-table">
                <div className="compact-quotes-head">
                  <span>Cliente e veículo</span>
                  <span>Tempo em aberto</span>
                  <span>Valores do orçamento</span>
                  <span>Próximo lembrete</span>
                  <span>Decisão</span>
                  <span>Ações</span>
                </div>
              {visibleOpenQuotes.length ? (
                visibleOpenQuotes.map((a) => {
                  const daysOpen = Math.max(
                    0,
                    Math.floor(
                      (Date.now() - new Date(a.date + "T12:00:00").getTime()) /
                      86400000,
                    ),
                  ),
                    reminderDays = reminderDaysFor(a),
                    reminderDue =
                      !!a.quoteFollowUpDueDate &&
                      a.quoteFollowUpDueDate <= iso(new Date()),
                    budgetTotals = quoteBudgetTotals(a);
                  return (
                    <article className="compact-quote-row" key={a.id}>
                      <span className="compact-quote-client">
                        <b>{a.client}</b>
                        <small>
                          {a.vehicle || "Veículo não informado"} ·{" "}
                          {a.plate || "Sem placa"}
                        </small>
                        {hasAgendaLink(a) ? (
                          <small className="quote-scheduled">
                            ✓ Enviado para agenda · {new Date(`${agendaLink(a)?.date || a.serviceScheduledFor}T12:00:00`).toLocaleDateString("pt-BR")}{agendaLink(a)?.time || a.serviceScheduledTime ? ` às ${agendaLink(a)?.time || a.serviceScheduledTime}` : ""}
                          </small>
                        ) : a.serviceAppointmentId ? (
                          <small className="quote-invalid-link">
                            ⚠ Não enviado — vínculo antigo sem atendimento na agenda
                          </small>
                        ) : (
                          <small className="quote-not-scheduled">Ainda não enviado para a agenda</small>
                        )}
                      </span>
                      <span className="compact-quote-age">
                        <b>{daysOpen} {daysOpen === 1 ? "dia" : "dias"}</b>
                        <small>
                          {new Date(a.date + "T12:00:00").toLocaleDateString(
                            "pt-BR",
                          )}
                        </small>
                        {a.quoteSentAt && (
                          <small>
                            Enviado por {a.quoteSentBy || "não informado"}
                          </small>
                        )}
                      </span>
                      <span className="compact-quote-values">
                        <b>Total: {brl(budgetTotals.total)}</b>
                        {budgetTotals.hasParts && <small>Peças: {brl(budgetTotals.parts)}</small>}
                        {budgetTotals.hasTires && <small>Pneus: {brl(budgetTotals.tires)}</small>}
                        {budgetTotals.hasLabor && <small>Mão de obra: {brl(budgetTotals.labor)}</small>}
                        {budgetTotals.hasGabaritagem && <small>Gabaritagem: {brl(budgetTotals.gabaritagem)}</small>}
                        {!budgetTotals.hasParts && !budgetTotals.hasTires && !budgetTotals.hasLabor && !budgetTotals.hasGabaritagem && <small className="quote-budget-empty">Valores ainda não preenchidos</small>}
                      </span>
                      <span className="compact-reminder">
                        <span className="compact-reminder-control">
                          <input
                            type="number"
                            min="1"
                            max="90"
                            value={reminderDays}
                            onChange={(event) =>
                              setReminderDayDrafts((current) => ({
                                ...current,
                                [a.id]: Math.max(
                                  1,
                                  Math.min(90, Number(event.target.value) || 1),
                                ),
                              }))
                            }
                            aria-label={`Dias para lembrar ${a.client}`}
                          />
                          <small>dias</small>
                          <button onClick={() => scheduleQuoteReminder(a)}>
                            Programar
                          </button>
                        </span>
                        <span className="compact-reminder-exact">
                          <small>ou data:</small>
                          <input
                            type="date"
                            value={a.quoteFollowUpDueDate || ""}
                            onChange={(event) => updateQuoteFollowUp(a.id, {
                              quoteFollowUpDueDate: event.target.value || undefined,
                              quoteFollowUpDecision: event.target.value ? "message" : undefined,
                            })}
                            aria-label={`Data exata do lembrete para ${a.client}`}
                          />
                        </span>
                        <small
                          className={`compact-reminder-date${reminderDue ? " due" : ""}`}
                        >
                          {a.quoteFollowUpDueDate
                            ? `${reminderDue ? "Lembrete vencido: " : "Lembrar em: "}${new Date(`${a.quoteFollowUpDueDate}T12:00:00`).toLocaleDateString("pt-BR")}`
                            : "Lembrete ainda não programado"}
                        </small>
                        {a.quoteFollowUpPreparedAt && (
                          <small>
                            Última mensagem preparada em{" "}
                            {new Date(a.quoteFollowUpPreparedAt).toLocaleDateString(
                              "pt-BR",
                            )}
                          </small>
                        )}
                      </span>
                      <span className="compact-quote-decision">
                        <label>
                          <input
                            type="checkbox"
                            checked={a.quoteFollowUpDecision === "message"}
                            onChange={(event) =>
                              updateQuoteFollowUp(a.id, {
                                quoteFollowUpDecision: event.target.checked
                                  ? "message"
                                  : undefined,
                              })
                            }
                          />
                          Mandar nova mensagem
                        </label>
                        <label>
                          <input
                            type="checkbox"
                            checked={false}
                            onChange={(event) => {
                              if (
                                event.target.checked &&
                                confirm(
                                  `Confirmar que ${a.client} desistiu de fazer o serviço?`,
                                )
                              )
                                updateQuoteFollowUp(a.id, {
                                  quoteFollowUpDecision: "declined",
                                  quoteFollowUpDueDate: undefined,
                                });
                            }}
                          />
                          Cliente desistiu
                        </label>
                      </span>
                      <div className="compact-quote-actions">
                        <button onClick={() => open(a)}>
                          Abrir orçamento
                        </button>
                        <button onClick={() => setQuoteSummary(a)}>
                          Resumo
                        </button>
                        <button onClick={() => print(a)}>
                          Imprimir
                        </button>
                        <button
                          className="wa"
                          onClick={() => prepareQuoteFollowUp(a)}
                        >
                          Preparar mensagem
                        </button>
                        <button
                          className="danger"
                          onClick={() => remove(a)}
                        >
                          Excluir
                        </button>
                      </div>
                    </article>
                  );
                })
              ) : (
                <p style={{ padding: 16 }}>Nenhum orçamento encontrado nesta aba.</p>
              )}
              </div>
            </div>
            {declinedQuotes.length > 0 && (
              <details className="declined-quotes">
                <summary>
                  Clientes que desistiram ({declinedQuotes.length})
                </summary>
                {declinedQuotes.map((a) => (
                  <div className="declined-quote-row" key={a.id}>
                    <span>
                      <b>{a.client}</b>
                      <small>
                        {a.vehicle || "Veículo não informado"} ·{" "}
                        {a.plate || "Sem placa"}
                        {a.quoteFollowUpUpdatedBy
                          ? ` · registrado por ${a.quoteFollowUpUpdatedBy}`
                          : ""}
                      </small>
                    </span>
                    <button
                      onClick={() =>
                        updateQuoteFollowUp(a.id, {
                          quoteFollowUpDecision: "message",
                          quoteFollowUpDueDate: reminderDateFromToday(
                            reminderDaysFor(a),
                          ),
                        })
                      }
                    >
                      Reabrir acompanhamento
                    </button>
                  </div>
                ))}
              </details>
            )}
          </div>
          {quoteSummary && (
            <div
              className="quote-summary-backdrop"
              role="dialog"
              aria-modal="true"
              aria-label={`Resumo do atendimento de ${quoteSummary.client}`}
              onMouseDown={(event) => {
                if (event.target === event.currentTarget) setQuoteSummary(null);
              }}
            >
              <div className="quote-summary-modal">
                <header>
                  <span>
                    <small>RESUMO DO ATENDIMENTO</small>
                    <h2>{quoteSummary.client}</h2>
                  </span>
                  <button className="quote-summary-close" onClick={() => setQuoteSummary(null)} aria-label="Fechar resumo">×</button>
                </header>
                <div className="quote-summary-body">
                  <div className="quote-summary-customer">
                    <span><small>Veículo / modelo</small><b>{quoteSummary.vehicle || "Não informado"}</b></span>
                    <span><small>Marca</small><b>{quoteSummary.vehicleBrand || "Não informada"}</b></span>
                    <span><small>Placa</small><b>{quoteSummary.plate || "Não informada"}</b></span>
                    <span><small>Data do atendimento</small><b>{new Date(`${quoteSummary.date}T12:00:00`).toLocaleDateString("pt-BR")} · {quoteSummary.time}</b></span>
                    <span><small>Contato</small><b>{quoteSummary.phone || "Não informado"}</b></span>
                    <span><small>Quilometragem</small><b>{quoteSummary.km || "Não informada"}</b></span>
                    <span><small>Avaliador</small><b>{quoteSummary.tech || quoteSummary.evaluationRecordedBy || "Não informado"}</b></span>
                  </div>
                  <section className="quote-summary-section">
                    <h3>Itens encontrados na avaliação</h3>
                    <div className="quote-summary-list">
                      {quoteSummaryFindings.length ? quoteSummaryFindings.map((item, index) => (
                        <div className="quote-summary-row" key={`${item.name}-${index}`}>
                          <span><b>{item.name}</b>{item.note && <small>{item.note}</small>}{item.quoted && <small>Selecionado para orçamento</small>}</span>
                          <strong className={`quote-summary-state ${item.state || ""}`}>{item.state === "g" ? "Bom estado" : item.state === "y" ? "Atenção" : item.state === "r" ? "Troca urgente" : "Orçar"}</strong>
                        </div>
                      )) : <p className="quote-summary-empty">Nenhum item registrado na avaliação.</p>}
                    </div>
                  </section>
                  <section className="quote-summary-section">
                    <h3><span>Peças incluídas no orçamento</span><strong>{brl(quoteSummaryPartsTotal)}</strong></h3>
                    <div className="quote-summary-list">
                      {quoteSummaryParts.length ? quoteSummaryParts.map((part: any, index: number) => (
                        <div className="quote-summary-row" key={`${part.item || part.name}-${index}`}>
                          <span><b>{part.item || part.name}</b><small>{[part.brand, part.code].filter(Boolean).join(" · ") || "Sem marca/código informado"}</small></span>
                          <span className="quote-summary-value"><b>{brl((Number(part.qty) || 1) * saleOf(part, 5))}</b><small>{Number(part.qty) || 1}x · {brl(saleOf(part, 5))} cada</small></span>
                        </div>
                      )) : <p className="quote-summary-empty">Nenhuma peça incluída.</p>}
                    </div>
                  </section>
                  <section className="quote-summary-section">
                    <h3><span>Serviços incluídos no orçamento</span><strong>{brl(quoteSummaryServicesTotal)}</strong></h3>
                    <div className="quote-summary-list">
                      {quoteSummaryServices.length ? quoteSummaryServices.map((service: any, index: number) => (
                        <div className="quote-summary-row" key={`${service.name}-${index}`}><b>{service.name}</b><span className="quote-summary-value"><b>{brl(service.value)}</b><small>{service.qty}x</small></span></div>
                      )) : <p className="quote-summary-empty">Nenhum serviço incluído.</p>}
                    </div>
                  </section>
                  <div className="quote-summary-total"><span><b>TOTAL DO ORÇAMENTO</b><small>Peças e serviços</small></span><strong>{brl(quoteSummaryTotal)}</strong></div>
                  <div className="quote-summary-notes">
                    <div className="quote-summary-note"><b>Relato do cliente</b>{quoteSummary.note || "Nenhum relato registrado."}</div>
                    <div className="quote-summary-note"><b>Observações técnicas</b>{quoteSummary.budget?.patioNotes || quoteSummary.internalNote || "Nenhuma observação registrada."}</div>
                  </div>
                </div>
                <div className="quote-summary-footer">
                  <button onClick={() => setQuoteSummary(null)}>Fechar resumo</button>
                  {quoteSummary.quoteChannel === "whatsapp" && !hasAgendaLink(quoteSummary) && (
                    <button
                      className="primary"
                      onClick={() => {
                        setScheduleTarget(quoteSummary);
                        setScheduleDate(iso(new Date()));
                        setScheduleTime("");
                        setQuoteSummary(null);
                      }}
                    >
                      Enviar para agendamento
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
          {scheduleTarget && (
            <div className="quote-summary-backdrop" role="dialog" aria-modal="true" aria-label={`Agendar ${scheduleTarget.client}`}>
              <div className="quote-summary-modal quote-schedule-modal">
                <style>{`.quote-schedule-modal{max-width:560px}.quote-schedule-modal p{color:#526274;line-height:1.5}.quote-schedule-fields{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:18px}.quote-schedule-fields label{display:grid;gap:6px;font-size:12px;font-weight:900;color:#34445c}.quote-schedule-fields input{padding:10px;border:1px solid #b9c9d9;border-radius:8px;font-size:14px}@media(max-width:560px){.quote-schedule-fields{grid-template-columns:1fr}}`}</style>
                <header><span><small>ENVIAR PARA AGENDA</small><h2>{scheduleTarget.client}</h2></span><button className="quote-summary-close" onClick={() => setScheduleTarget(null)} aria-label="Fechar">×</button></header>
                <div className="quote-summary-body">
                  <p><b>Cliente já possui orçamento prévio.</b> O agendamento levará o veículo, contato e os itens/valores que foram enviados pelo WhatsApp.</p>
                  <div className="quote-schedule-fields">
                    <label>Data do atendimento<input type="date" value={scheduleDate} onChange={(event) => setScheduleDate(event.target.value)} /></label>
                    <label>Horário<input type="time" value={scheduleTime} onChange={(event) => setScheduleTime(event.target.value)} /></label>
                  </div>
                </div>
                <div className="quote-summary-footer"><button onClick={() => setScheduleTarget(null)}>Cancelar</button><button className="primary" onClick={() => { if (!scheduleDate || !scheduleTime) { alert("Informe a data e o horário do atendimento."); return; } scheduleQuote(scheduleTarget, scheduleDate, scheduleTime); setScheduleTarget(null); alert("Atendimento enviado para a agenda com a prévia do orçamento."); }}>Enviar para agenda</button></div>
              </div>
            </div>
          )}
          </>
        )}
        {reportMode === "andamento" && (
          <div className="management-report-panel workshop-map-panel">
            <style>{`
              .workshop-map-panel{overflow:hidden}.workshop-map-help{max-width:660px;color:#64748b;font-size:12px;line-height:1.45}.workshop-layout{display:grid;grid-template-columns:minmax(430px,1.5fr) minmax(300px,.8fr);gap:18px;align-items:start}.workshop-map{position:relative;width:100%;max-width:780px;margin:0 auto;border:1px solid #cbd5e1;border-radius:14px;background:#e5e7eb;box-shadow:0 8px 24px #0f172a18;overflow:hidden}.workshop-map>.workshop-floorplan{position:relative!important;display:block!important;width:100%!important;height:auto!important}.workshop-map-marker{position:absolute;z-index:3;width:18%;min-width:98px;height:120px;transform:translate(-50%,-50%);border:0;background:transparent;padding:0;cursor:pointer}.workshop-vehicle{display:grid;justify-items:center;gap:2px}.workshop-vehicle-art{position:relative;width:var(--car-width,122px);height:var(--car-height,78px);margin:26px 0;transform:rotate(var(--car-rotation,90deg));filter:drop-shadow(0 4px 5px #0009)}.workshop-vehicle-art>span{position:absolute;inset:0;background:var(--vehicle-color);-webkit-mask:url('/veiculo-vista-superior.png') center/contain no-repeat;mask:url('/veiculo-vista-superior.png') center/contain no-repeat}.workshop-vehicle-art img{object-fit:contain;mix-blend-mode:multiply}.workshop-vehicle-label{display:grid;width:100%;max-width:126px;padding:4px 5px;border:1px solid #ffffff80;border-radius:6px;background:#101923d9;color:#fff;box-shadow:0 2px 8px #0007;text-align:center;line-height:1.05;backdrop-filter:blur(3px)}.workshop-vehicle-label strong{overflow:hidden;color:#ffd43b;font-size:7px;text-overflow:ellipsis;white-space:nowrap;text-transform:uppercase}.workshop-vehicle-label b{margin-top:1px;font-size:9px;letter-spacing:.5px}.workshop-vehicle-label .workshop-vehicle-model{display:block;overflow:visible;margin-top:2px;color:#fff;font-size:7px;font-weight:900;line-height:1.1;white-space:normal}.workshop-map-marker .workshop-vehicle{position:relative;width:100%;height:100%}.workshop-map-marker .workshop-vehicle-art{position:absolute;left:50%;top:50%;margin:0;transform:translate(-50%,-50%) rotate(var(--car-rotation,90deg))}.workshop-map-marker .workshop-vehicle-label{position:absolute;z-index:4;left:50%;top:calc(50% + var(--label-offset,24px));transform:translateX(-50%)}.workshop-map-marker:focus-visible{outline:3px solid #168b4b;outline-offset:3px;border-radius:8px}.workshop-position-list{display:grid;gap:9px;max-height:980px;overflow:auto;padding-right:3px}.workshop-position-card{display:grid;grid-template-columns:92px 1fr;gap:10px;align-items:center;padding:10px;border:1px solid #d8e0e8;border-radius:11px;background:#fff}.workshop-position-card .workshop-vehicle-art{width:66px;height:43px;margin:0;transform:none}.workshop-position-card .workshop-vehicle-label{display:none}.workshop-position-info{display:grid;gap:4px;min-width:0}.workshop-position-info>b{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.workshop-position-info .workshop-card-vehicle{display:block;overflow:hidden;color:#111d2b;font-size:12px;font-weight:900;text-overflow:ellipsis;white-space:nowrap}.workshop-position-info small{color:#64748b}.workshop-position-info label{display:flex;align-items:center;gap:7px;margin-top:3px;color:#334155;font-size:11px;font-weight:900}.workshop-position-info select{min-width:0;flex:1;padding:7px;border:1px solid #aab6c4;border-radius:7px;background:#fff;font-weight:800}.workshop-position-actions{display:flex;gap:6px;margin-top:3px}.workshop-position-actions button{padding:6px 8px;font-size:10px}.workshop-position-updated{font-size:9px!important}.workshop-empty{padding:18px;border:1px dashed #aab6c4;border-radius:10px;background:#f8fafc;color:#64748b;text-align:center}.app.dark .workshop-position-card,.app.dark .workshop-position-info select{background:#111c29;color:#fff}.app.dark .workshop-position-info .workshop-card-vehicle{color:#fff}.app.dark .workshop-map-help,.app.dark .workshop-position-info small{color:#aeb9c7}@media(max-width:1000px){.workshop-layout{grid-template-columns:1fr}.workshop-position-list{max-height:none}.workshop-position-card{grid-template-columns:80px 1fr}}@media(max-width:620px){.workshop-map-wrap{overflow-x:auto;padding-bottom:8px}.workshop-map{min-width:720px}.workshop-position-card{grid-template-columns:70px 1fr}.workshop-position-card .workshop-vehicle-art{width:58px;height:39px}}
            `}</style>
            <style>{`
              .workshop-page{height:calc(100vh - 80px);padding:8px 12px!important;overflow:hidden}.workshop-page .report-screen{width:100%!important;max-width:none!important;margin:0!important}.workshop-page .workshop-map-panel{margin:0!important;padding:0!important;border:0!important;background:transparent!important;box-shadow:none!important;overflow:visible}.workshop-page .workshop-map-panel>.management-report-head{display:none!important}.workshop-page .workshop-layout{position:relative;display:grid!important;grid-template-columns:1fr!important;place-items:start center;min-height:calc(100vh - 100px);gap:0!important}.workshop-page .workshop-map-wrap{display:flex;width:100%;justify-content:center;overflow:visible}.workshop-page .workshop-map{width:min(100%,calc((100vh - 112px)*1.5142));max-width:none;margin:0 auto}.workshop-vehicle-drawer{position:absolute;z-index:30;top:8px;right:8px;width:min(430px,42vw);max-height:calc(100vh - 135px);border:1px solid #b8c4d1;border-radius:12px;background:#fffffff2;box-shadow:0 12px 35px #0f172a38;overflow:hidden;backdrop-filter:blur(8px)}.workshop-vehicle-drawer:not([open]){width:auto}.workshop-vehicle-drawer>summary{display:flex;align-items:center;justify-content:space-between;gap:14px;min-width:205px;padding:11px 14px;background:#111d2b;color:#fff;font-size:13px;font-weight:900;cursor:pointer;list-style:revert}.workshop-vehicle-drawer>summary b{display:grid;place-items:center;min-width:25px;height:25px;border-radius:999px;background:#e31b23}.workshop-vehicle-drawer .workshop-position-list{max-height:calc(100vh - 190px);padding:10px;overflow:auto}.workshop-vehicle-label strong{color:#fff}.workshop-vehicle-label.servico{background:#116b37e8}.workshop-vehicle-label.revisao{background:#7040a7e8}.workshop-vehicle-label.retorno{background:#c6530be8}.workshop-vehicle-label.orcamento,.workshop-vehicle-label.avaliou{background:#9a7200e8}.workshop-vehicle-label.gabaritagem{background:#a8175de8}.workshop-vehicle-label.alinhamento-balanceamento{background:#08758fe8}.workshop-vehicle-label.scheduled-service{background:#1d4ed8e8}.workshop-position-card.servico{border-left:5px solid #159447}.workshop-position-card.revisao{border-left:5px solid #9b5de5}.workshop-position-card.retorno{border-left:5px solid #f97316}.workshop-position-card.orcamento,.workshop-position-card.avaliou{border-left:5px solid #d6a000}.workshop-position-card.gabaritagem{border-left:5px solid #db2777}.workshop-position-card.alinhamento-balanceamento{border-left:5px solid #0891b2}.workshop-position-card.scheduled-service{border-left:5px solid #2563eb}.app.dark .workshop-vehicle-drawer{background:#111c29f2}@media(max-width:760px){.workshop-page{overflow:auto}.workshop-page .workshop-map{width:100%;min-width:720px}.workshop-vehicle-drawer{position:fixed;top:92px;right:10px;width:calc(100vw - 20px);max-height:calc(100vh - 110px)}}
            `}</style>
            <div className="management-report-head">
              <span>
                <h2>Veículos na oficina</h2>
                <p>
                  {inProgress.length} {inProgress.length === 1 ? "veículo" : "veículos"} aguardando avaliação ou conclusão
                </p>
                <small className="workshop-map-help">
                  Escolha a posição de cada veículo na lista. A planta e as posições ficam salvas para toda a equipe.
                </small>
              </span>
            </div>
            <div className="workshop-layout">
              <div className="workshop-map-wrap">
                <div className="workshop-map">
                  <Image
                    className="workshop-floorplan"
                    src="/oficina-planta-horizontal.jpg"
                    alt="Planta real da oficina com posições numeradas de 1 a 11"
                    width={1543}
                    height={1019}
                    sizes="(max-width: 1000px) 100vw, 65vw"
                    priority
                  />
                  {inProgress
                    .filter((appointment) => appointment.workshopPosition)
                    .map((appointment) => {
                      const spot = WORKSHOP_SPOTS.find(
                        ({ id }) => id === appointment.workshopPosition,
                      );
                      if (!spot) return null;
                      return (
                        <button
                          type="button"
                          key={appointment.id}
                          className="workshop-map-marker"
                          style={
                            {
                              left: `${100 - spot.top}%`,
                              top: `${spot.left}%`,
                              "--car-rotation": `${spot.rotation + 90}deg`,
                              "--car-width":
                                typeof spot.id === "number" ? "134px" : "122px",
                              "--car-height":
                                typeof spot.id === "number" ? "86px" : "78px",
                              "--label-offset":
                                spot.id === "rampa-gabaritagem"
                                  ? "-26px"
                                  : typeof spot.id === "number"
                                    ? "24px"
                                    : "32px",
                            } as CSSProperties
                          }
                          onClick={() => open(appointment)}
                          title={`Abrir atendimento de ${appointment.client}`}
                        >
                          <VehicleTopView appointment={appointment} compact />
                        </button>
                      );
                    })}
                </div>
              </div>
              <details className="workshop-vehicle-drawer">
                <summary>
                  <span>Veículos e posições</span>
                  <b>{inProgress.length}</b>
                </summary>
                <div className="workshop-position-list">
                {inProgress.length ? (
                  inProgress.map((appointment) => {
                    const catalog = findVehicle(appointment.vehicle || "");
                    const brand =
                      appointment.vehicleBrand ||
                      catalog?.[1] ||
                      "Marca não informada";
                    return (
                      <article
                        className={`workshop-position-card ${apptClass(appointment)}`}
                        key={appointment.id}
                      >
                        <VehicleTopView appointment={appointment} />
                        <div className="workshop-position-info">
                          <b>{appointment.client}</b>
                          <strong className="workshop-card-vehicle">
                            {appointment.vehicle || "Modelo não informado"} · {brand}
                            {appointment.vehicleColor
                              ? ` · ${appointment.vehicleColor}`
                              : ""}
                          </strong>
                          <small>
                            {inProgressLabel(appointment)} · {appointment.plate || "Sem placa"}
                          </small>
                          <label>
                            Posição
                            <select
                              value={appointment.workshopPosition || ""}
                              onChange={(event) =>
                                onSetWorkshopPosition(
                                  appointment.id,
                                  !event.target.value
                                    ? undefined
                                    : /^\d+$/.test(event.target.value)
                                      ? Number(event.target.value)
                                      : event.target.value,
                                )
                              }
                            >
                              <option value="">Sem posição</option>
                              {WORKSHOP_SPOTS.map(({ id, label }) => (
                                <option
                                  key={id}
                                  value={id}
                                  disabled={
                                    !!workshopPositionOwners.get(id) &&
                                    workshopPositionOwners.get(id) !==
                                      appointment.id
                                  }
                                >
                                  {label}
                                  {!!workshopPositionOwners.get(id) &&
                                  workshopPositionOwners.get(id) !==
                                    appointment.id
                                    ? " — ocupada"
                                    : ""}
                                </option>
                              ))}
                            </select>
                          </label>
                          <div className="workshop-position-actions">
                            <button type="button" onClick={() => open(appointment)}>
                              Continuar atendimento
                            </button>
                            {appointment.workshopPosition && (
                              <button
                                type="button"
                                onClick={() =>
                                  onSetWorkshopPosition(appointment.id, undefined)
                                }
                              >
                                Retirar da planta
                              </button>
                            )}
                          </div>
                          {appointment.workshopPositionUpdatedBy && (
                            <small className="workshop-position-updated">
                              Movido por {appointment.workshopPositionUpdatedBy}
                            </small>
                          )}
                        </div>
                      </article>
                    );
                  })
                ) : (
                  <p className="workshop-empty">Nenhum atendimento em andamento.</p>
                )}
                </div>
              </details>
            </div>
          </div>
        )}
        {reportMode === "registros" && (
          <>
            <div className="reporthead">
              <Title
                a="Relatórios e acompanhamento"
                b="Dados reais da agenda, avaliações, retornos, garantias e revisões."
              />
              <div className="reportfilters">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                >
                  <option value="todos">Todos os registros</option>
                  <option value="agendados">Agendamentos</option>
                  <option value="aprovadas">Avaliações aprovadas</option>
                  <option value="nao_aprovadas">
                    Avaliações não aprovadas
                  </option>
                  <option value="retornos">Retornos</option>
                  <option value="garantias">Garantias</option>
                  <option value="revisoes">Revisões de 30 dias</option>
                  <option value="faltas">Faltas</option>
                </select>
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar cliente, veículo ou placa..."
                />
              </div>
            </div>
            <div className="report-summary">
              <span>
                <b>{rows.length}</b> registros encontrados
              </span>
              <small>Relatório sem valores financeiros</small>
            </div>
            <div className="reporttable">
              <div className="reportrow head">
                <b>Data</b>
                <b>Cliente</b>
                <b>Veículo</b>
                <b>Placa</b>
                <b>Situação</b>
                <b>Avaliador</b>
                <b>Ações</b>
              </div>
              {rows.length === 0 && (
                <div className="report-empty">
                  Nenhum registro encontrado para este filtro.
                </div>
              )}
              {rows.map((a) => (
                <div className="reportrow" key={a.id}>
                  <span>
                    {new Date(a.date + "T12:00:00").toLocaleDateString("pt-BR")}{" "}
                    · {a.time}
                  </span>
                  <span>{a.client}</span>
                  <span>{a.vehicle || "Não informado"}</span>
                  <span>{a.plate || "Sem placa"}</span>
                  <span
                    className={
                      "reportstatus " +
                      (a.status === "servico"
                        ? "done"
                        : a.status === "faltou"
                          ? "missed"
                          : "working")
                    }
                  >
                    {category(a)}
                  </span>
                  <span>
                    {a.tech || "Não informado"}
                    {a.budgetEditedBy && (
                      <small>Orçamento: {a.budgetEditedBy}</small>
                    )}
                    {a.lastEditedBy && (
                      <small>Última edição: {a.lastEditedBy}</small>
                    )}
                  </span>
                  <span className="report-actions">
                    <button onClick={() => open(a)}>
                      {a.budget?.processStatus === "Finalizado"
                        ? "Visualizar atendimento"
                        : "Abrir"}
                    </button>
                    <button onClick={() => edit(a)}>Editar</button>
                    {a.status === "avaliou" && a.type === "cliente" && (
                      <button
                        onClick={() =>
                          message(
                            `Olá, ${a.client}! Tudo bem? Gostaríamos de saber se deseja dar continuidade ao orçamento da Monocenter para o veículo ${a.vehicle || ""}${a.plate ? `, placa ${a.plate}` : ""}. Podemos ajudar com o agendamento?`,
                            a.phone || "",
                            a,
                          )
                        }
                      >
                        Mensagem
                      </button>
                    )}
                    <button onClick={() => print(a)}>Imprimir</button>
                    <button className="danger" onClick={() => remove(a)}>
                      Excluir
                    </button>
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
      {printRow && (
        <div className="report-document">
          <style>{`
            .report-document .mercosul-plate{display:inline-grid;grid-template-rows:7px 1fr;box-sizing:border-box;width:68px;height:28px;margin-top:3px;border:1px solid #162f82;border-radius:4px;overflow:hidden;background:#f8f8f7;color:#080808;font-family:Arial,Helvetica,sans-serif;line-height:1}.report-document .mercosul-plate-top{display:grid;grid-template-columns:1fr 1fr auto;align-items:center;padding:0 3px;background:#153891;color:#fff;font-size:5px;letter-spacing:.3px}.report-document .mercosul-plate-top b{font-size:5px}.report-document .mercosul-plate-top i{position:relative;width:9px;height:5px;border-radius:1px;background:#159447}.report-document .mercosul-plate-top i:after{position:absolute;content:"";inset:1px 2px;background:#f6d64a;clip-path:polygon(50% 0,100% 50%,50% 100%,0 50%)}.report-document .mercosul-plate>strong{display:flex;align-items:center;justify-content:center;padding-top:1px;color:#090909;font-size:16px;letter-spacing:2.2px;white-space:nowrap}
          `}</style>
          <h1>MONOCENTER ALINHAMENTO TÉCNICO</h1>
          <p>
            Av. Itavuvu, 5341 - Jd. Santa Cecília - Sorocaba/SP · WhatsApp (15)
            99657-4741
          </p>
          <h2>{category(printRow)}</h2>
          <div className="report-data">
            <span>
              <b>Data e horário</b>
              {new Date(printRow.date + "T12:00:00").toLocaleDateString(
                "pt-BR",
              )}{" "}
              · {printRow.time}
            </span>
            <span>
              <b>Cliente</b>
              {printRow.client}
            </span>
            <span>
              <b>Veículo</b>
              {printRow.vehicle || "Não informado"}
            </span>
            <span>
              <b>Placa</b>
              <MercosulPlate plate={printRow.plate} />
            </span>
            <span>
              <b>Situação</b>
              {category(printRow)}
            </span>
            <span>
              <b>Avaliador</b>
              {printRow.tech || "Não informado"}
            </span>
          </div>
          <h3>Relato / observação</h3>
          <p className="report-note">
            {printRow.note || "Nenhuma observação registrada."}
          </p>
          {printRow.evaluation && (
            <>
              <h3>Itens avaliados</h3>
              {evaluatedItems.length === 0 ? (
                <p className="report-note">
                  Nenhum estado de peça foi informado.
                </p>
              ) : (
                evaluatedItems.map((x, i) => (
                  <div
                    className={"report-item state-" + x.state}
                    key={x.name + i}
                  >
                    <span>
                      {i + 1}. {x.name}
                    </span>
                    <b>{stateLabel(x.state)}</b>
                  </div>
                ))
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
const TITLES: Record<View, [string, string]> = {
  agenda: [
    "Agenda Monocenter",
    "Agendamentos, ausências e situação dos atendimentos.",
  ],
  veiculos: [
    "Veículos na oficina",
    "Modelos aguardando avaliação, revisão ou conclusão do serviço.",
  ],
  laudos: [
    "Laudos de geometria",
    "Importe o PDF, vincule a um veículo na oficina ou salve como orçamento avulso.",
  ],
  atendimento: [
    "Atendimento concluído",
    "Avaliação, orçamento aprovado e conferência final.",
  ],
  avaliacao: [
    "Avaliação veicular",
    "Checklist técnico de suspensão, freios e peças do veículo.",
  ],
  avaliacao_manual: [
    "Avaliação manual",
    "Imprima a ficha em branco para a equipe preencher antes de lançar a avaliação no sistema.",
  ],
  orcamento: [
    "Montar orçamento",
    "Custos, margem, peças e tabela de serviços.",
  ],
  orcamento_whats: [
    "Orçamento Whats",
    "Cadastre o pedido recebido pelo WhatsApp antes de montar o orçamento.",
  ],
  orcamento_rapido_whats: [
    "Orçamento rápido Whats",
    "Informe os serviços e valores para seguir direto à proposta.",
  ],
  orcamentos_whats: [
    "Relatório de orçamentos Whats",
    "Consulte, pesquise, imprima e envie um orçamento Whats para a agenda.",
  ],
  proposta: ["Orçamento do cliente", "Data, placa, pagamento e mensagem."],
  torque: [
    "Conferência de torque",
    "Geometria, alinhamento, segurança e finalização do serviço.",
  ],
  revisao: [
    "Revisão de 30 dias",
    "Conferência cortesia do serviço executado anteriormente.",
  ],
  compras: [
    "Pedido de compra",
    "Acompanhe as peças compradas, recebidas e conferidas.",
  ],
  orcamentos_abertos: [
    "Orçamentos em aberto",
    "Acompanhe retornos, programe lembretes e imprima a listagem.",
  ],
  relatorios: [
    "Relatórios de avaliações",
    "Consulte avaliações em andamento e finalizadas.",
  ],
  historico: [
    "Histórico de alterações",
    "Veja quem alterou cada informação e quando.",
  ],
  config: ["Configurações", "Técnicos, avaliadores, feriados e emendas."],
};
