import { FormEvent, useMemo, useState } from "react";

type OfferStatus = "proposed" | "accepted" | "declined";

type CandidateProfile = {
  name: string;
  careerSummary: string;
  desiredRole: string;
  contactStatus: "pending" | "requested";
};

type ScoutOffer = {
  id: string;
  company: string;
  role: string;
  assessmentLabel: string;
  status: OfferStatus;
  message: string;
};

type ChatMessage = {
  id: string;
  sender: "candidate" | "recruiter";
  text: string;
};

const initialProfile: CandidateProfile = {
  name: "김민정",
  careerSummary: "제조 ERP 운영 12년, 생산관리와 현장 개선 프로젝트 리드",
  desiredRole: "제조업 운영관리 매니저",
  contactStatus: "pending"
};

const initialOffers: ScoutOffer[] = [
  {
    id: "offer-1",
    company: "한빛제조",
    role: "생산 운영관리 계약직",
    assessmentLabel: "관리형 상",
    status: "proposed",
    message: "ERP 운영 경험과 제조 현장 이해도가 맞아 6개월 프로젝트를 제안합니다."
  },
  {
    id: "offer-2",
    company: "세림테크",
    role: "공정 개선 자문",
    assessmentLabel: "실무형 중",
    status: "declined",
    message: "주 2회 자문 형태로 공정 데이터 정리를 함께하고 싶습니다."
  }
];

const initialMessages: ChatMessage[] = [
  {
    id: "message-1",
    sender: "recruiter",
    text: "수락 감사합니다. 편하신 첫 미팅 가능 시간을 알려주세요."
  },
  {
    id: "message-2",
    sender: "candidate",
    text: "다음 주 화요일 오전이 가능합니다. 세부 업무 범위도 함께 받고 싶습니다."
  }
];

const statusLabel: Record<OfferStatus, string> = {
  proposed: "대기",
  accepted: "수락",
  declined: "거절"
};

export default function App() {
  const [profile, setProfile] = useState<CandidateProfile>(initialProfile);
  const [draftProfile, setDraftProfile] =
    useState<CandidateProfile>(initialProfile);
  const [offers, setOffers] = useState<ScoutOffer[]>(initialOffers);
  const [activeOfferId, setActiveOfferId] = useState(initialOffers[0].id);
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages);
  const [draftMessage, setDraftMessage] = useState("");

  const activeOffer = useMemo(
    () => offers.find((offer) => offer.id === activeOfferId) ?? offers[0],
    [activeOfferId, offers]
  );

  const acceptedOffers = offers.filter((offer) => offer.status === "accepted");

  function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfile(draftProfile);
  }

  function updateOfferStatus(id: string, status: OfferStatus) {
    setOffers((currentOffers) =>
      currentOffers.map((offer) =>
        offer.id === id ? { ...offer, status } : offer
      )
    );

    if (status === "accepted") {
      setProfile((currentProfile) => ({
        ...currentProfile,
        contactStatus: "requested"
      }));
      setActiveOfferId(id);
    }
  }

  function sendMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedMessage = draftMessage.trim();

    if (!trimmedMessage || activeOffer.status !== "accepted") {
      return;
    }

    setMessages((currentMessages) => [
      ...currentMessages,
      {
        id: `message-${currentMessages.length + 1}`,
        sender: "candidate",
        text: trimmedMessage
      }
    ]);
    setDraftMessage("");
  }

  return (
    <main className="app-shell">
      <style>{styles}</style>

      <header className="topbar">
        <div>
          <p className="eyebrow">Senior Match</p>
          <h1>중장년 경력 매칭 대시보드</h1>
        </div>
        <div className="summary-strip" aria-label="매칭 요약">
          <span>프로필 1단계</span>
          <span>제안 {offers.length}건</span>
          <span>수락 {acceptedOffers.length}건</span>
        </div>
      </header>

      <section className="workspace" aria-label="주요 작업 영역">
        <form className="panel profile-panel" onSubmit={saveProfile}>
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Candidate</p>
              <h2>프로필 입력</h2>
            </div>
            <span className="badge">연락처 후수집</span>
          </div>

          <label>
            이름
            <input
              value={draftProfile.name}
              onChange={(event) =>
                setDraftProfile({
                  ...draftProfile,
                  name: event.target.value
                })
              }
            />
          </label>

          <label>
            경력
            <textarea
              value={draftProfile.careerSummary}
              onChange={(event) =>
                setDraftProfile({
                  ...draftProfile,
                  careerSummary: event.target.value
                })
              }
            />
          </label>

          <label>
            희망 직무
            <input
              value={draftProfile.desiredRole}
              onChange={(event) =>
                setDraftProfile({
                  ...draftProfile,
                  desiredRole: event.target.value
                })
              }
            />
          </label>

          <button className="primary-button" type="submit">
            프로필 저장
          </button>
        </form>

        <section className="panel candidate-card" aria-label="후보자 요약">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">AI Label</p>
              <h2>{profile.name}</h2>
            </div>
            <span className="badge strong">관리형 상</span>
          </div>
          <dl className="info-list">
            <div>
              <dt>경력</dt>
              <dd>{profile.careerSummary}</dd>
            </div>
            <div>
              <dt>희망 직무</dt>
              <dd>{profile.desiredRole}</dd>
            </div>
            <div>
              <dt>연락처</dt>
              <dd>
                {profile.contactStatus === "requested"
                  ? "수락 후 수집 요청"
                  : "매칭 확정 전 미수집"}
              </dd>
            </div>
          </dl>
        </section>

        <section className="panel offers-panel" aria-label="스카우트 제안">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Scout</p>
              <h2>스카우트 제안</h2>
            </div>
          </div>

          <div className="offer-list">
            {offers.map((offer) => (
              <article className="offer-row" key={offer.id}>
                <div>
                  <div className="row-title">
                    <strong>{offer.company}</strong>
                    <span className={`status ${offer.status}`}>
                      {statusLabel[offer.status]}
                    </span>
                  </div>
                  <p>{offer.role}</p>
                  <p>{offer.message}</p>
                </div>
                <div className="offer-actions">
                  <button
                    className="secondary-button"
                    type="button"
                    onClick={() => setActiveOfferId(offer.id)}
                  >
                    대화 보기
                  </button>
                  <button
                    className="primary-button"
                    type="button"
                    onClick={() => updateOfferStatus(offer.id, "accepted")}
                  >
                    수락
                  </button>
                  <button
                    className="danger-button"
                    type="button"
                    onClick={() => updateOfferStatus(offer.id, "declined")}
                  >
                    거절
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="panel company-panel" aria-label="기업 제안 결과">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Company</p>
              <h2>제안 결과</h2>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>기업</th>
                <th>포지션</th>
                <th>AI 레이블</th>
                <th>결과</th>
              </tr>
            </thead>
            <tbody>
              {offers.map((offer) => (
                <tr key={offer.id}>
                  <td>{offer.company}</td>
                  <td>{offer.role}</td>
                  <td>{offer.assessmentLabel}</td>
                  <td>
                    <span className={`status ${offer.status}`}>
                      {statusLabel[offer.status]}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="panel message-panel" aria-label="메시지 연결">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">Message</p>
              <h2>{activeOffer.company}</h2>
            </div>
            <span className={`status ${activeOffer.status}`}>
              {statusLabel[activeOffer.status]}
            </span>
          </div>

          <div className="message-list">
            {activeOffer.status === "accepted" ? (
              messages.map((message) => (
                <p className={`message ${message.sender}`} key={message.id}>
                  {message.text}
                </p>
              ))
            ) : (
              <p className="empty-message">제안 수락 후 대화가 열립니다.</p>
            )}
          </div>

          <form className="message-form" onSubmit={sendMessage}>
            <input
              disabled={activeOffer.status !== "accepted"}
              value={draftMessage}
              onChange={(event) => setDraftMessage(event.target.value)}
              placeholder="메시지 입력"
            />
            <button
              className="primary-button"
              disabled={activeOffer.status !== "accepted"}
              type="submit"
            >
              전송
            </button>
          </form>
        </section>
      </section>
    </main>
  );
}

const styles = `
  * {
    box-sizing: border-box;
  }

  body {
    margin: 0;
    background: #f5f7fb;
    color: #17202a;
    font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  }

  button,
  input,
  textarea {
    font: inherit;
  }

  button {
    min-height: 40px;
    border: 0;
    border-radius: 8px;
    padding: 0 14px;
    font-weight: 700;
    cursor: pointer;
  }

  button:disabled,
  input:disabled {
    cursor: not-allowed;
    opacity: 0.58;
  }

  .app-shell {
    min-height: 100vh;
    padding: 24px;
  }

  .topbar {
    max-width: 1180px;
    margin: 0 auto 20px;
    display: flex;
    align-items: end;
    justify-content: space-between;
    gap: 16px;
  }

  h1,
  h2,
  p {
    margin: 0;
  }

  h1 {
    margin-top: 4px;
    font-size: 28px;
    line-height: 1.25;
  }

  h2 {
    font-size: 18px;
    line-height: 1.3;
  }

  .eyebrow {
    color: #1d4ed8;
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0;
    text-transform: uppercase;
  }

  .summary-strip {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  .summary-strip span,
  .badge,
  .status {
    display: inline-flex;
    align-items: center;
    min-height: 28px;
    border-radius: 8px;
    padding: 4px 10px;
    background: #eaf1ff;
    color: #1d4ed8;
    font-size: 13px;
    font-weight: 800;
    white-space: nowrap;
  }

  .badge.strong {
    background: #dbeafe;
    color: #1746a2;
  }

  .workspace {
    max-width: 1180px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: minmax(260px, 0.9fr) minmax(320px, 1.2fr);
    gap: 16px;
  }

  .panel {
    border: 1px solid #d9e2f0;
    border-radius: 8px;
    background: #ffffff;
    padding: 18px;
  }

  .panel-heading {
    display: flex;
    align-items: start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 16px;
  }

  .profile-panel,
  .candidate-card {
    min-height: 320px;
  }

  .offers-panel,
  .message-panel {
    grid-column: span 2;
  }

  label {
    display: grid;
    gap: 7px;
    margin-bottom: 12px;
    color: #344054;
    font-size: 14px;
    font-weight: 700;
  }

  input,
  textarea {
    width: 100%;
    border: 1px solid #cbd5e1;
    border-radius: 8px;
    background: #ffffff;
    color: #17202a;
    padding: 10px 12px;
  }

  textarea {
    min-height: 112px;
    resize: vertical;
  }

  .primary-button {
    background: #1d4ed8;
    color: #ffffff;
  }

  .secondary-button {
    background: #eef2f7;
    color: #17202a;
  }

  .danger-button {
    background: #fee2e2;
    color: #991b1b;
  }

  .info-list {
    display: grid;
    gap: 14px;
    margin: 0;
  }

  .info-list div {
    border-bottom: 1px solid #eef2f7;
    padding-bottom: 12px;
  }

  .info-list div:last-child {
    border-bottom: 0;
    padding-bottom: 0;
  }

  dt {
    color: #64748b;
    font-size: 13px;
    font-weight: 800;
  }

  dd {
    margin: 5px 0 0;
    color: #17202a;
    line-height: 1.55;
  }

  .offer-list {
    display: grid;
    gap: 12px;
  }

  .offer-row {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 16px;
    align-items: center;
    border: 1px solid #e5ebf3;
    border-radius: 8px;
    padding: 14px;
  }

  .offer-row p {
    margin-top: 6px;
    color: #52606d;
    line-height: 1.5;
  }

  .row-title {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }

  .offer-actions {
    display: flex;
    gap: 8px;
    flex-wrap: wrap;
    justify-content: flex-end;
  }

  .status.proposed {
    background: #fef3c7;
    color: #92400e;
  }

  .status.accepted {
    background: #dcfce7;
    color: #166534;
  }

  .status.declined {
    background: #fee2e2;
    color: #991b1b;
  }

  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
  }

  th,
  td {
    border-bottom: 1px solid #e5ebf3;
    padding: 11px 8px;
    text-align: left;
    vertical-align: middle;
  }

  th {
    color: #64748b;
    font-size: 13px;
  }

  .message-list {
    min-height: 180px;
    display: grid;
    align-content: start;
    gap: 10px;
    margin-bottom: 14px;
  }

  .message {
    max-width: 72%;
    border-radius: 8px;
    padding: 10px 12px;
    line-height: 1.5;
  }

  .message.recruiter {
    background: #eef2f7;
  }

  .message.candidate {
    justify-self: end;
    background: #dbeafe;
  }

  .empty-message {
    color: #64748b;
  }

  .message-form {
    display: grid;
    grid-template-columns: 1fr auto;
    gap: 8px;
  }

  @media (max-width: 860px) {
    .app-shell {
      padding: 16px;
    }

    .topbar {
      align-items: start;
      flex-direction: column;
    }

    .summary-strip {
      justify-content: flex-start;
    }

    .workspace {
      grid-template-columns: 1fr;
    }

    .offers-panel,
    .message-panel {
      grid-column: auto;
    }

    .offer-row {
      grid-template-columns: 1fr;
    }

    .offer-actions {
      justify-content: flex-start;
    }

    table {
      display: block;
      overflow-x: auto;
      white-space: nowrap;
    }
  }

  @media (max-width: 520px) {
    h1 {
      font-size: 23px;
    }

    .panel {
      padding: 14px;
    }

    .message {
      max-width: 100%;
    }

    .message-form {
      grid-template-columns: 1fr;
    }
  }
`;
