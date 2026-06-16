import React, { useState, useMemo, useEffect } from "react";
import { Plus, Search, Trash2, Edit2, X, Check, Clock, Users, Wallet, Trophy, Beer, AlertTriangle, Loader2, LogOut } from "lucide-react";
import { supabase } from "./supabaseClient";
import Login from "./Login";

const SIZES = ["PP", "P", "M", "G", "GG", "XG"];

function Logo() {
  return (
    <div className="logo">
      <Beer size={28} strokeWidth={2.5} />
      <div className="logo-text">
        <span className="logo-line1">CORRIDA</span>
        <span className="logo-line2">DOS BARES</span>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, accent }) {
  return (
    <div className={`stat-card ${accent}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-info">
        <span className="stat-value">{value}</span>
        <span className="stat-label">{label}</span>
      </div>
    </div>
  );
}

function ParticipantForm({ initial, onSave, onCancel, saving }) {
  const [form, setForm] = useState(
    initial || { nome: "", telefone: "", camisa: "M", numero: "", status: "pendente" }
  );

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function submit(e) {
    e.preventDefault();
    if (!form.nome.trim() || !form.numero.trim()) return;
    onSave(form);
  }

  return (
    <div className="modal-overlay" onClick={onCancel}>
      <form className="modal" onClick={(e) => e.stopPropagation()} onSubmit={submit}>
        <div className="modal-header">
          <h2>{initial ? "Editar corredor" : "Novo corredor"}</h2>
          <button type="button" className="icon-btn" onClick={onCancel} aria-label="Fechar">
            <X size={20} />
          </button>
        </div>

        <label className="field">
          <span>Nome completo</span>
          <input
            type="text"
            value={form.nome}
            onChange={(e) => update("nome", e.target.value)}
            placeholder="Ex: Bartolomeu Nunes"
            autoFocus
          />
        </label>

        <label className="field">
          <span>Telefone / WhatsApp</span>
          <input
            type="text"
            value={form.telefone}
            onChange={(e) => update("telefone", e.target.value)}
            placeholder="(98) 99999-9999"
          />
        </label>

        <div className="field-row">
          <label className="field">
            <span>Número de peito</span>
            <input
              type="text"
              value={form.numero}
              onChange={(e) => update("numero", e.target.value)}
              placeholder="074"
            />
          </label>

          <label className="field">
            <span>Tamanho da camisa</span>
            <select value={form.camisa} onChange={(e) => update("camisa", e.target.value)}>
              {SIZES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="field">
          <span>Status do pagamento</span>
          <div className="status-toggle">
            <button
              type="button"
              className={`status-option pago ${form.status === "pago" ? "active" : ""}`}
              onClick={() => update("status", "pago")}
            >
              <Check size={16} /> Pago
            </button>
            <button
              type="button"
              className={`status-option pendente ${form.status === "pendente" ? "active" : ""}`}
              onClick={() => update("status", "pendente")}
            >
              <Clock size={16} /> Pendente
            </button>
          </div>
        </label>

        <div className="modal-actions">
          <button type="button" className="btn btn-ghost" onClick={onCancel}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving ? <Loader2 size={16} className="spin" /> : null}
            {initial ? "Salvar alterações" : "Cadastrar corredor"}
          </button>
        </div>
      </form>
    </div>
  );
}

function ParticipantRow({ p, onEdit, onDelete, onToggleStatus }) {
  return (
    <tr>
      <td className="cell-numero">
        <span className="bib">{p.numero}</span>
      </td>
      <td className="cell-nome">
        <span className="nome">{p.nome}</span>
        <span className="telefone">{p.telefone}</span>
      </td>
      <td className="cell-camisa">
        <span className="size-pill">{p.camisa}</span>
      </td>
      <td className="cell-status">
        <button
          className={`status-badge ${p.status}`}
          onClick={() => onToggleStatus(p)}
          title="Clique para alternar status"
        >
          {p.status === "pago" ? <Check size={14} /> : <Clock size={14} />}
          {p.status === "pago" ? "Pago" : "Pendente"}
        </button>
      </td>
      <td className="cell-actions">
        <button className="icon-btn" onClick={() => onEdit(p)} aria-label="Editar">
          <Edit2 size={16} />
        </button>
        <button className="icon-btn danger" onClick={() => onDelete(p)} aria-label="Excluir">
          <Trash2 size={16} />
        </button>
      </td>
    </tr>
  );
}

export default function App() {
  const [session, setSession] = useState(undefined);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("todos");
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      fetchParticipants();
    }
  }, [session]);

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  async function fetchParticipants() {
    setLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from("participants")
      .select("*")
      .order("numero", { ascending: true });

    if (error) {
      setError(error.message);
    } else {
      setParticipants(data || []);
    }
    setLoading(false);
  }

  const stats = useMemo(() => {
    const total = participants.length;
    const pagos = participants.filter((p) => p.status === "pago").length;
    const pendentes = total - pagos;
    return { total, pagos, pendentes };
  }, [participants]);

  const filtered = useMemo(() => {
    return participants
      .filter((p) => {
        if (filter === "pagos") return p.status === "pago";
        if (filter === "pendentes") return p.status === "pendente";
        return true;
      })
      .filter((p) => {
        const q = search.trim().toLowerCase();
        if (!q) return true;
        return (
          p.nome.toLowerCase().includes(q) ||
          String(p.numero).toLowerCase().includes(q) ||
          (p.telefone || "").toLowerCase().includes(q)
        );
      })
      .sort((a, b) => String(a.numero).localeCompare(String(b.numero), undefined, { numeric: true }));
  }, [participants, search, filter]);

  async function handleSave(data) {
    setSaving(true);
    setError(null);

    if (editing) {
      const { error } = await supabase
        .from("participants")
        .update({
          nome: data.nome,
          telefone: data.telefone,
          numero: data.numero,
          camisa: data.camisa,
          status: data.status,
        })
        .eq("id", editing.id);

      if (error) {
        setError(error.message);
      } else {
        setParticipants((list) =>
          list.map((p) => (p.id === editing.id ? { ...p, ...data } : p))
        );
        setShowForm(false);
        setEditing(null);
      }
    } else {
      const { data: inserted, error } = await supabase
        .from("participants")
        .insert([
          {
            nome: data.nome,
            telefone: data.telefone,
            numero: data.numero,
            camisa: data.camisa,
            status: data.status,
          },
        ])
        .select()
        .single();

      if (error) {
        setError(error.message);
      } else {
        setParticipants((list) => [...list, inserted]);
        setShowForm(false);
        setEditing(null);
      }
    }
    setSaving(false);
  }

  async function handleDelete(p) {
    if (!confirm(`Remover ${p.nome} da lista?`)) return;

    const { error } = await supabase.from("participants").delete().eq("id", p.id);
    if (error) {
      setError(error.message);
    } else {
      setParticipants((list) => list.filter((x) => x.id !== p.id));
    }
  }

  async function handleToggleStatus(p) {
    const novoStatus = p.status === "pago" ? "pendente" : "pago";

    const { error } = await supabase
      .from("participants")
      .update({ status: novoStatus })
      .eq("id", p.id);

    if (error) {
      setError(error.message);
    } else {
      setParticipants((list) =>
        list.map((x) => (x.id === p.id ? { ...x, status: novoStatus } : x))
      );
    }
  }

  function openEdit(p) {
    setEditing(p);
    setShowForm(true);
  }

  if (session === undefined) {
    return (
      <div className="app">
        <div className="bg-dots" aria-hidden="true" />
        <div className="empty-state full-page">
          <Loader2 size={40} className="spin" />
          <p style={{ color: "#fbeedc" }}>Carregando...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Login />;
  }

  return (
    <div className="app">
      <div className="bg-dots" aria-hidden="true" />

      <header className="header">
        <button className="logout-btn" onClick={handleLogout} title="Sair">
          <LogOut size={16} />
          <span>Sair</span>
        </button>
        <Logo />
        <div className="header-sub">
          <span className="edicao">2ª EDIÇÃO</span>
          <span className="local">CAROLINA — MA</span>
        </div>
      </header>

      <main className="main">
        {error && (
          <div className="error-banner">
            <AlertTriangle size={18} />
            <span>
              Erro ao conectar com o banco: {error}. Verifique o arquivo .env e a configuração do Supabase (veja README.md).
            </span>
          </div>
        )}

        <section className="stats">
          <StatCard icon={<Users size={22} />} label="Inscritos" value={stats.total} accent="accent-yellow" />
          <StatCard icon={<Wallet size={22} />} label="Pagamentos OK" value={stats.pagos} accent="accent-green" />
          <StatCard icon={<Clock size={22} />} label="Pendentes" value={stats.pendentes} accent="accent-orange" />
        </section>

        <section className="toolbar">
          <div className="search-box">
            <Search size={18} />
            <input
              type="text"
              placeholder="Buscar por nome, número ou telefone..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filters">
            <button className={`filter-btn ${filter === "todos" ? "active" : ""}`} onClick={() => setFilter("todos")}>
              Todos
            </button>
            <button className={`filter-btn ${filter === "pagos" ? "active" : ""}`} onClick={() => setFilter("pagos")}>
              Pagos
            </button>
            <button
              className={`filter-btn ${filter === "pendentes" ? "active" : ""}`}
              onClick={() => setFilter("pendentes")}
            >
              Pendentes
            </button>
          </div>

          <button
            className="btn btn-primary"
            onClick={() => {
              setEditing(null);
              setShowForm(true);
            }}
          >
            <Plus size={18} /> Novo corredor
          </button>
        </section>

        <section className="table-wrap">
          {loading ? (
            <div className="empty-state">
              <Loader2 size={40} className="spin" />
              <p>Carregando inscritos...</p>
            </div>
          ) : filtered.length === 0 ? (
            <div className="empty-state">
              <Trophy size={40} />
              <p>Nenhum corredor encontrado.</p>
              <span>Ajuste a busca ou cadastre um novo participante.</span>
            </div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Nº</th>
                  <th>Corredor</th>
                  <th>Camisa</th>
                  <th>Pagamento</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((p) => (
                  <ParticipantRow
                    key={p.id}
                    p={p}
                    onEdit={openEdit}
                    onDelete={handleDelete}
                    onToggleStatus={handleToggleStatus}
                  />
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>

      {showForm && (
        <ParticipantForm
          initial={editing}
          saving={saving}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
}
