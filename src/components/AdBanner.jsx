import { useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabase";

const AD_TABLE_CANDIDATES = ["advertisements", "ads", "ad_banners"];

const looksLikeMissingTable = (error) => {
  if (!error) return false;
  const message = (error.message || "").toLowerCase();
  return (
    message.includes("does not exist") ||
    message.includes("relation") ||
    error.code === "PGRST205"
  );
};

const normalizeAdRecord = (item = {}) => ({
  id: item.id,
  title: item.title || item.name || "Promotion",
  description: item.description || "",
  image_url: item.image_url || item.image || "",
  link_url: item.link_url || item.url || "#",
  cta_text: item.cta_text || "Learn More",
  is_active:
    typeof item.is_active === "boolean" ? item.is_active : item.active ?? true,
});

function AdBanner({
  className = "",
  compact = false,
  forceTableName,
  onResolvedTable,
}) {
  const [tableName, setTableName] = useState(forceTableName || null);
  const [banner, setBanner] = useState(null);
  const [loading, setLoading] = useState(!forceTableName);

  useEffect(() => {
    let isMounted = true;

    const resolveTable = async () => {
      if (forceTableName) {
        setTableName(forceTableName);
        setLoading(false);
        return;
      }

      setLoading(true);
      for (const candidate of AD_TABLE_CANDIDATES) {
        const { error } = await supabase
          .from(candidate)
          .select("id", { count: "exact", head: true });

        if (!error || !looksLikeMissingTable(error)) {
          if (!isMounted) return;
          setTableName(candidate);
          onResolvedTable?.(candidate);
          setLoading(false);
          return;
        }
      }

      if (isMounted) {
        setTableName(null);
        setLoading(false);
      }
    };

    resolveTable();
    return () => {
      isMounted = false;
    };
  }, [forceTableName, onResolvedTable]);

  useEffect(() => {
    let isMounted = true;

    const fetchBanner = async () => {
      if (!tableName) return;

      let response = await supabase
        .from(tableName)
        .select("*")
        .eq("is_active", true)
        .order("created_at", { ascending: false })
        .limit(1);

      const isActiveFieldMissing =
        response.error &&
        (response.error.message || "").toLowerCase().includes("is_active");

      if (isActiveFieldMissing) {
        response = await supabase
          .from(tableName)
          .select("*")
          .eq("active", true)
          .order("created_at", { ascending: false })
          .limit(1);
      }

      if (response.error) {
        response = await supabase
          .from(tableName)
          .select("*")
          .order("created_at", { ascending: false })
          .limit(1);
      }

      if (isMounted) {
        const active = Array.isArray(response.data) ? response.data[0] : null;
        setBanner(active ? normalizeAdRecord(active) : null);
      }
    };

    fetchBanner();
    return () => {
      isMounted = false;
    };
  }, [tableName]);

  const wrapperClass = useMemo(() => {
    if (compact) {
      return `overflow-hidden rounded-md border border-slate-200 bg-white ${className}`;
    }
    return `overflow-hidden rounded-md border border-slate-200 bg-white shadow-card ${className}`;
  }, [className, compact]);

  if (loading || !banner) return null;

  return (
    <aside className={wrapperClass}>
      {banner.image_url && (
        <div className={compact ? "aspect-[1.7]" : "aspect-[2.4]"}>
          <img
            src={banner.image_url}
            alt={banner.title}
            className="h-full w-full object-cover"
            loading="lazy"
          />
        </div>
      )}
      <div className={compact ? "p-4" : "p-6"}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-brand-500">
          Sponsored
        </p>
        <h3 className="mt-2 text-xl font-semibold leading-tight text-slate-900">
          {banner.title}
        </h3>
        {banner.description && (
          <p className="mt-2 text-sm leading-7 text-slate-600">
            {banner.description}
          </p>
        )}
        <a
          href={banner.link_url || "#"}
          target="_blank"
          rel="noreferrer"
          className="mt-4 inline-flex rounded-md bg-brand-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          {banner.cta_text}
        </a>
      </div>
    </aside>
  );
}

export default AdBanner;
