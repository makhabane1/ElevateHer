import { AppLayout } from "@/components/app-layout";
import { requireRole, createSupabaseServerClient } from "@/lib/supabase-server";
import { Card, Badge, EmptyState } from "@/components/ui";
import {
  MessageCircle,
  Heart,
  Flag,
  Pencil,
  Trash2,
  Send,
  Users,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export const metadata = { title: "Community — ElevateHer" };

type Joined = { author_name: string | null; author_avatar: string | null };
const first = (x: unknown) => (Array.isArray(x) ? x[0] : x) as Joined | null;

const CATEGORIES = [
  "General",
  "Project showcase",
  "Question",
  "Wins",
  "Advice",
  "Events",
];
const REACTIONS = [
  { kind: "heart", label: "❤️" },
  { kind: "celebrate", label: "🎉" },
  { kind: "insightful", label: "💡" },
];

export default async function CommunityPage({
  searchParams,
}: {
  searchParams: Promise<{
    group?: string;
    q?: string;
    error?: string;
    success?: string;
  }>;
}) {
  const profile = await requireRole(["learner", "mentor", "admin"]);
  const {
    group,
    q,
    error: pageError,
    success: pageSuccess,
  } = await searchParams;
  const supabase = await createSupabaseServerClient();

  const [{ data: groups }, { data: memberships }] = await Promise.all([
    supabase.from("community_groups").select("*").order("name"),
    supabase
      .from("community_memberships")
      .select("group_id")
      .eq("user_id", profile.id),
  ]);
  const memberSet = new Set((memberships ?? []).map((m) => m.group_id));

  let postsQuery = supabase
    .from("community_posts")
    .select(
      "*, author:profiles(full_name, avatar_url), comments(count), reactions(kind)",
    )
    .eq("is_visible", true)
    .order("created_at", { ascending: false })
    .limit(30);
  if (group) postsQuery = postsQuery.eq("group_id", group);
  if (q) postsQuery = postsQuery.or(`title.ilike.%${q}%,content.ilike.%${q}%`);
  const { data: posts } = await postsQuery;

  return (
    <AppLayout>
      <div className="space-y-6">
        {pageError && (
          <p
            role="alert"
            className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
          >
            {pageError}
          </p>
        )}
        {pageSuccess && (
          <p
            role="status"
            className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700"
          >
            {pageSuccess}
          </p>
        )}

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Community</h1>
            <p className="mt-1 text-sm text-body">
              Share, ask and celebrate with women in tech.
            </p>
          </div>
          <form action="/community" className="flex gap-2">
            <input
              name="q"
              defaultValue={q}
              placeholder="Search posts…"
              aria-label="Search posts"
              className="w-48 rounded-xl border border-line bg-white px-3 py-2 text-sm"
            />
            <button className="rounded-xl bg-brand px-3 py-2 text-sm text-white">
              Go
            </button>
          </form>
        </div>

        {/* Groups */}
        <div className="flex flex-wrap gap-2">
          <a
            href="/community"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs ${!group ? "border-brand bg-brand text-white" : "border-line bg-white text-body"}`}
          >
            <MessageCircle className="h-3.5 w-3.5" /> All posts
          </a>
          {(groups ?? []).map((g) => (
            <div key={g.id} className="flex items-center gap-1">
              <a
                href={`/community?group=${g.id}`}
                className={`rounded-full border px-3.5 py-1.5 text-xs ${group === g.id ? "border-brand bg-brand text-white" : "border-line bg-white text-body"}`}
              >
                {g.is_announcement_group ? "📣 " : ""}
                {g.name}
              </a>
              <form action="/community/interact" method="post">
                <input type="hidden" name="intent" value="join" />
                <input type="hidden" name="group_id" value={g.id} />
                <button
                  className={`rounded-full px-2 py-1.5 text-[10px] font-medium ${memberSet.has(g.id) ? "text-emerald-600" : "text-body hover:text-brand"}`}
                  aria-label={
                    memberSet.has(g.id) ? `Leave ${g.name}` : `Join ${g.name}`
                  }
                >
                  {memberSet.has(g.id) ? "✓ joined" : "+ join"}
                </button>
              </form>
            </div>
          ))}
        </div>

        {/* Composer */}
        <Card>
          <form action="/community/post" method="post" className="space-y-3">
            <input
              name="title"
              placeholder="Title (optional)"
              maxLength={120}
              className="w-full rounded-xl border border-line px-4 py-2.5 text-sm"
            />
            <textarea
              name="content"
              rows={3}
              required
              minLength={10}
              maxLength={4000}
              placeholder="Share something with the community…"
              className="w-full rounded-xl border border-line px-4 py-2.5 text-sm"
            />
            <div className="flex flex-wrap gap-3">
              <select
                name="group_id"
                className="rounded-xl border border-line px-3 py-2 text-sm"
                aria-label="Post to group"
              >
                <option value="">No specific group</option>
                {(groups ?? []).map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name}
                  </option>
                ))}
              </select>
              <select
                name="category"
                className="rounded-xl border border-line px-3 py-2 text-sm"
                aria-label="Category"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="ml-auto inline-flex items-center gap-2 rounded-xl bg-brand px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-deep"
              >
                <Send className="h-4 w-4" /> Post
              </button>
            </div>
          </form>
        </Card>

        {/* Feed */}
        <section className="space-y-4">
          {(posts ?? []).length === 0 ? (
            <EmptyState
              icon={<MessageCircle className="h-8 w-8" />}
              title="No posts yet"
              description="Be the first to share something — your voice starts conversations."
            />
          ) : (
            (posts ?? []).map((p) => {
              const author = first(p.author);
              const isMine = p.author_id === profile.id;
              const commentCount = Array.isArray(p.comments)
                ? (p.comments[0]?.count ?? 0)
                : 0;
              return (
                <Card key={p.id}>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {author?.author_avatar ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={author.author_avatar}
                          alt=""
                          className="h-9 w-9 rounded-full object-cover"
                        />
                      ) : (
                        <span className="grid h-9 w-9 place-items-center rounded-full bg-pink-baby text-sm font-bold text-pink-rose">
                          {(author?.author_name ?? "A").charAt(0)}
                        </span>
                      )}
                      <div>
                        <p className="text-sm font-semibold text-plum">
                          {author?.author_name ?? "Community member"}
                        </p>
                        <p className="text-xs text-body/80">
                          {formatDistanceToNow(new Date(p.created_at), {
                            addSuffix: true,
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {p.category && <Badge tone="pink">{p.category}</Badge>}
                      {isMine && (
                        <details className="relative">
                          <summary
                            className="cursor-pointer list-none text-body hover:text-plum"
                            aria-label="Post options"
                          >
                            ⋯
                          </summary>
                          <div className="absolute right-0 z-10 mt-1 w-40 rounded-xl border border-line bg-white p-1 shadow-card">
                            <details className="p-1">
                              <summary className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-body hover:bg-brand-light">
                                <Pencil className="h-3.5 w-3.5" /> Edit
                              </summary>
                              <form
                                action="/community/post-edit"
                                method="post"
                                className="p-1"
                              >
                                <input
                                  type="hidden"
                                  name="post_id"
                                  value={p.id}
                                />
                                <textarea
                                  name="content"
                                  rows={3}
                                  defaultValue={p.content}
                                  className="w-full rounded-lg border border-line p-2 text-xs"
                                />
                                <button className="mt-1 w-full rounded-lg bg-brand px-2 py-1.5 text-xs text-white">
                                  Save
                                </button>
                              </form>
                            </details>
                            <form
                              action="/community/post-edit"
                              method="post"
                              className="p-1"
                            >
                              <input
                                type="hidden"
                                name="post_id"
                                value={p.id}
                              />
                              <input
                                type="hidden"
                                name="intent"
                                value="delete"
                              />
                              <button className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-xs text-rose-600 hover:bg-rose-50">
                                <Trash2 className="h-3.5 w-3.5" /> Delete
                              </button>
                            </form>
                          </div>
                        </details>
                      )}
                    </div>
                  </div>

                  {p.title && (
                    <h3 className="mt-3 font-semibold text-plum">{p.title}</h3>
                  )}
                  <p className="mt-1.5 whitespace-pre-wrap text-sm text-body">
                    {p.content}
                  </p>

                  {/* Reactions */}
                  <div className="mt-4 flex items-center gap-2 border-t border-line pt-3">
                    {REACTIONS.map((r) => {
                      const count = (
                        (p.reactions ?? []) as { kind: string }[]
                      ).filter((x) => x.kind === r.kind).length;
                      return (
                        <form
                          key={r.kind}
                          action="/community/interact"
                          method="post"
                        >
                          <input type="hidden" name="intent" value="react" />
                          <input type="hidden" name="post_id" value={p.id} />
                          <input type="hidden" name="kind" value={r.kind} />
                          <button
                            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs ${count > 0 ? "border-pink-blush bg-pink-baby/60" : "border-line"}`}
                          >
                            {r.label}{" "}
                            {count > 0 && (
                              <span className="font-medium">{count}</span>
                            )}
                          </button>
                        </form>
                      );
                    })}
                    <span className="ml-auto inline-flex items-center gap-1 text-xs text-body">
                      <MessageCircle className="h-3.5 w-3.5" /> {commentCount}
                    </span>
                    <form action="/community/interact" method="post">
                      <input type="hidden" name="intent" value="report" />
                      <input type="hidden" name="post_id" value={p.id} />
                      <input
                        type="hidden"
                        name="reason"
                        value="Reported from feed"
                      />
                      <button
                        className="text-xs text-body/70 hover:text-pink-rose"
                        aria-label="Report post"
                      >
                        <Flag className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  </div>

                  {/* Comments */}
                  <details className="mt-2">
                    <summary className="cursor-pointer text-xs font-medium text-brand">
                      View & add comments
                    </summary>
                    <div className="mt-3 space-y-3">
                      {commentCount > 0 && <CommentsLoader postId={p.id} />}
                      <form
                        action="/community/interact"
                        method="post"
                        className="flex gap-2"
                      >
                        <input type="hidden" name="intent" value="comment" />
                        <input type="hidden" name="post_id" value={p.id} />
                        <input
                          name="content"
                          required
                          maxLength={2000}
                          placeholder="Write a comment…"
                          className="flex-1 rounded-xl border border-line px-3 py-2 text-sm"
                        />
                        <button className="rounded-xl bg-brand px-3 py-2 text-xs text-white">
                          Comment
                        </button>
                      </form>
                    </div>
                  </details>
                </Card>
              );
            })
          )}
        </section>
      </div>
    </AppLayout>
  );
}

async function CommentsLoader({ postId }: { postId: string }) {
  const supabase = await createSupabaseServerClient();
  const { data: comments } = await supabase
    .from("community_comments")
    .select("*, author:profiles(full_name)")
    .eq("post_id", postId)
    .order("created_at");
  return (
    <ul className="space-y-2 border-l-2 border-line pl-3">
      {(
        (comments ?? []) as {
          id: string;
          content: string;
          author: unknown;
          created_at: string;
        }[]
      ).map((c) => {
        const a = first(c.author);
        return (
          <li key={c.id} className="text-sm">
            <p>
              <span className="font-medium text-plum">
                {a?.author_name ?? "Member"}
              </span>{" "}
              <span className="text-xs text-body/70">
                ·{" "}
                {formatDistanceToNow(new Date(c.created_at), {
                  addSuffix: true,
                })}
              </span>
            </p>
            <p className="text-body">{c.content}</p>
          </li>
        );
      })}
    </ul>
  );
}
