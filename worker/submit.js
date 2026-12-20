/**
 * Anonymous tree-submission endpoint for ShortRifter/Trees.
 *
 * Required Worker secrets/vars:
 *   GITHUB_TOKEN       Fine-grained PAT with Contents: Read and write,
 *                      Pull requests: Read and write on ShortRifter/Trees.
 *   TURNSTILE_SECRET   Cloudflare Turnstile secret key.
 *   TURNSTILE_SITE_KEY Not used here; configure it in index.html.
 *   ALLOWED_ORIGIN     https://shortrifter.github.io
 *
 * Deploy this file as a Cloudflare Worker. Set the secrets in Worker settings.
 */
const API = "https://api.github.com";
const OWNER = "ShortRifter";
const REPO = "Trees";
const BASE = "main";
const MAX_BODY = 12000;

function cors(origin, env) {
  const allowed = env.ALLOWED_ORIGIN || "https://shortrifter.github.io";
  return {
    "Access-Control-Allow-Origin": origin === allowed ? allowed : allowed,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Vary": "Origin"
  };
}
function json(data, status, headers) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {"Content-Type":"application/json; charset=utf-8", ...headers}
  });
}
function clean(value, max = 500) {
  return String(value || "").trim().slice(0, max);
}
function validEntry(raw) {
  if (!raw || !["Android","TWRP"].includes(raw.type)) return "Choose Android or TWRP.";
  if (!clean(raw.device,100) || !clean(raw.codename,100)) return "Device and codename are required.";
  let url;
  try { url = new URL(raw.tree_url); } catch { return "Enter a valid source repository URL."; }
  if (url.protocol !== "https:" || url.hostname !== "github.com" || url.pathname.split("/").filter(Boolean).length < 2) {
    return "The source must be a GitHub repository URL.";
  }
  return null;
}
function toBase64Utf8(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary);
}
async function github(path, env, options = {}) {
  const response = await fetch(API + path, {
    ...options,
    headers: {
      "Authorization": "Bearer " + env.GITHUB_TOKEN,
      "Accept": "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "Trees-Anonymous-Submission",
      ...(options.headers || {})
    }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.message || "GitHub API request failed.";
    throw new Error(message);
  }
  return data;
}
async function handle(request, env) {
  const origin = request.headers.get("Origin") || "";
  const headers = cors(origin, env);
  if (request.method === "OPTIONS") return new Response(null, {status:204, headers});
  if (request.method !== "POST") return json({error:"Method not allowed."},405,headers);
  if (origin !== (env.ALLOWED_ORIGIN || "https://shortrifter.github.io")) {
    return json({error:"Origin not allowed."},403,headers);
  }
  if (!env.GITHUB_TOKEN || !env.TURNSTILE_SECRET) {
    return json({error:"Submission service is not configured yet."},503,headers);
  }
  const rawBody = await request.text();
  if (rawBody.length > MAX_BODY) return json({error:"Submission is too large."},413,headers);
  let payload;
  try { payload = JSON.parse(rawBody); } catch { return json({error:"Invalid request."},400,headers); }
  const entry = payload.entry || {};
  const validation = validEntry(entry);
  if (validation) return json({error:validation},400,headers);
  if (!payload.turnstile) return json({error:"Complete the anti-spam check."},400,headers);

  const verify = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method:"POST",
    headers:{"Content-Type":"application/x-www-form-urlencoded"},
    body:new URLSearchParams({secret:env.TURNSTILE_SECRET,response:payload.turnstile,remoteip:request.headers.get("CF-Connecting-IP") || ""})
  });
  const verification = await verify.json();
  if (!verification.success) return json({error:"Anti-spam verification failed. Please try again."},400,headers);

  const fields = ["device","codename","models","tree_url","tree_branch","android_base","twrp_branch","build_target","kernel","kernel_version","vendor","recovery_partition","decryption","adb_mtp_otg","layout","notes","maintainer","tested"];
  const item = {type:entry.type};
  for (const field of fields) item[field] = clean(entry[field], field === "notes" ? 2000 : 500);
  item.submitted_at = new Date().toISOString();

  const ref = await github("/repos/" + OWNER + "/" + REPO + "/git/ref/heads/" + BASE, env);
  const branch = "tree-submissions/" + item.codename.toLowerCase().replace(/[^a-z0-9-]/g,"-").slice(0,40) + "-" + crypto.randomUUID().slice(0,8);
  await github("/repos/" + OWNER + "/" + REPO + "/git/refs", env, {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({ref:"refs/heads/" + branch,sha:ref.object.sha})
  });

  const file = await github("/repos/" + OWNER + "/" + REPO + "/contents/trees.json?ref=" + encodeURIComponent(branch), env);
  const decoded = atob(file.content.replace(/\n/g,""));
  const bytes = Uint8Array.from(decoded, c => c.charCodeAt(0));
  const current = JSON.parse(new TextDecoder().decode(bytes));
  if (!Array.isArray(current.trees)) throw new Error("Catalog JSON has an invalid format.");
  current.trees.push(item);
  await github("/repos/" + OWNER + "/" + REPO + "/contents/trees.json", env, {
    method:"PUT", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({
      message:"Add " + item.type + " tree: " + item.device + " (" + item.codename + ")",
      content:toBase64Utf8(JSON.stringify(current,null,2) + "\n"),
      sha:file.sha,
      branch
    })
  });

  const title = "[" + item.type + "] " + item.device + " (" + item.codename + ")";
  const body = [
    "## Anonymous device tree submission",
    "",
    "This pull request was generated by the public submission form. Please verify the source and compatibility claims before merging.",
    "",
    "- Device: " + item.device,
    "- Codename: " + item.codename,
    "- Source: " + item.tree_url,
    "- Submitted: " + item.submitted_at,
    "",
    "Please check model compatibility, branch/buildability, licensing, and all feature claims."
  ].join("\n");
  const pr = await github("/repos/" + OWNER + "/" + REPO + "/pulls", env, {
    method:"POST", headers:{"Content-Type":"application/json"},
    body:JSON.stringify({title,head:branch,base:BASE,body,maintainer_can_modify:true})
  });
  return json({url:pr.html_url,number:pr.number},201,headers);
}
export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch (error) {
      const origin = request.headers.get("Origin") || "";
      return json({error:"Could not create the pull request. Please try again later."},500,cors(origin,env));
    }
  }
};
