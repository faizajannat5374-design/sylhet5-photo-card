import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import { Download, ImagePlus, Trash2, CalendarDays } from "lucide-react";
import "./style.css";

const W = 1200, H = 1218;
const today = () => new Intl.DateTimeFormat("bn-BD", {
  day: "numeric", month: "long", year: "numeric"
}).format(new Date());

function App() {
  const [intro, setIntro] = useState("আ. লীগের ক্রমাগত মিছিলে উত্তপ্ত কানাইঘাট");
  const [headlineWhite, setHeadlineWhite] = useState("কানাইঘাটে শেখ হাসিনার ছবি সংবলিত");
  const [headlineYellow, setHeadlineYellow] = useState("ব্যানার নিয়ে মিছিল, গ্রেফতার ২ জন");
  const [footer, setFooter] = useState("সিলেট-৫ পেইজের সঙ্গে থাকুন");
  const [date, setDate] = useState(today());
  const [showDate, setShowDate] = useState(false);
  const [images, setImages] = useState([]);
  const [fontSize, setFontSize] = useState(68);
  const [introSize, setIntroSize] = useState(34);
  const [footerSize, setFooterSize] = useState(34);
  const [logoText, setLogoText] = useState("সিলেট-৫");
  const canvasRef = useRef(null);
  const imageRefs = useRef([]);

  useEffect(() => {
    imageRefs.current = images.map(item => {
      const img = new Image();
      img.src = item.url;
      img.onload = draw;
      return img;
    });
    draw();
  }, [images, intro, headlineWhite, headlineYellow, footer, date, showDate, fontSize, introSize, footerSize, logoText]);

  function drawPhoto(ctx, img, x, y, w, h) {
    if (!img || !img.complete || !img.naturalWidth) return;
    const scale = Math.max(w / img.width, h / img.height);
    const sw = w / scale, sh = h / scale;
    const sx = (img.width - sw) / 2, sy = (img.height - sh) / 2;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    ctx.restore();
  }

  function wrapLines(ctx, text, maxWidth) {
    const words = (text || "").trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let line = "";
    for (const word of words) {
      const test = line ? `${line} ${word}` : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        lines.push(line);
        line = word;
      } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  function fitText(ctx, text, maxWidth, preferred, min = 34) {
    let size = preferred;
    while (size > min) {
      ctx.font = `700 ${size}px "Noto Sans Bengali", sans-serif`;
      if (wrapLines(ctx, text, maxWidth).length <= 2) break;
      size -= 2;
    }
    return size;
  }

  function draw() {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0, 0, W, H);

    // Fixed brand palette and card background.
    ctx.fillStyle = "#4b0505";
    ctx.fillRect(0, 0, W, H);

    // Photo frame: one image by default; optional 2–4 image collage.
    const px = 5, py = 10, pw = 1190, ph = 650, border = 6;
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(px, py, pw, ph, 52);
    ctx.clip();
    const imgs = imageRefs.current;
    if (imgs.length === 1) {
      drawPhoto(ctx, imgs[0], px + border, py + border, pw - border * 2, ph - border * 2);
    } else if (imgs.length === 2) {
      drawPhoto(ctx, imgs[0], px + border, py + border, (pw - border * 2) / 2 - 3, ph - border * 2);
      drawPhoto(ctx, imgs[1], px + pw / 2 + 3, py + border, (pw - border * 2) / 2 - 3, ph - border * 2);
    } else if (imgs.length >= 3) {
      const iw = (pw - border * 2 - 8) / 2;
      const ih = (ph - border * 2 - 8) / 2;
      drawPhoto(ctx, imgs[0], px + border, py + border, iw, ih);
      drawPhoto(ctx, imgs[1], px + border + iw + 8, py + border, iw, ih);
      drawPhoto(ctx, imgs[2], px + border, py + border + ih + 8, iw, ih);
      if (imgs[3]) drawPhoto(ctx, imgs[3], px + border + iw + 8, py + border + ih + 8, iw, ih);
    } else {
      ctx.fillStyle = "#76534e";
      ctx.fillRect(px + border, py + border, pw - border * 2, ph - border * 2);
      ctx.fillStyle = "#fff1d2";
      ctx.textAlign = "center";
      ctx.font = '700 42px "Noto Sans Bengali", sans-serif';
      ctx.fillText("এখানে সংবাদ ছবি যুক্ত করুন", W / 2, 350);
    }
    ctx.restore();

    // Yellow rounded frame around photo.
    ctx.strokeStyle = "#f5df22";
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.roundRect(px + 1, py + 1, pw - 2, ph - 2, 52);
    ctx.stroke();

    // Centered brand capsule.
    ctx.fillStyle = "#80514d";
    ctx.beginPath();
    ctx.roundRect(390, 675, 420, 90, 30);
    ctx.fill();
    ctx.save();
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 0;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = '900 56px "Noto Sans Bengali", sans-serif';
    ctx.lineWidth = 9;
    ctx.strokeStyle = "#ffe21c";
    ctx.strokeText(logoText, 600, 720);
    ctx.fillStyle = "#140900";
    ctx.fillText(logoText, 600, 720);
    ctx.restore();

    // Headline frame.
    ctx.strokeStyle = "#d8c8c1";
    ctx.lineWidth = 2;
    ctx.strokeRect(34, 800, 1132, 365);

    // Subtle watermark behind text.
    ctx.save();
    ctx.globalAlpha = 0.12;
    ctx.fillStyle = "#b77b70";
    ctx.textAlign = "center";
    ctx.font = '900 190px "Noto Sans Bengali", sans-serif';
    ctx.fillText("সিলেট-৫", 600, 1020);
    ctx.restore();

    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    if (showDate) {
      ctx.fillStyle = "#f4e9e4";
      ctx.font = '600 24px "Noto Sans Bengali", sans-serif';
      ctx.fillText(date, 600, 790);
    }

    ctx.fillStyle = "#fff";
    let s1 = fitText(ctx, intro, 1030, introSize, 24);
    ctx.font = `600 ${s1}px "Noto Sans Bengali", sans-serif`;
    const introLines = wrapLines(ctx, intro, 1030);
    let iy = introLines.length > 1 ? 842 : 850;
    introLines.slice(0, 2).forEach(line => { ctx.fillText(line, 600, iy); iy += s1 * 1.2; });

    const combined = headlineWhite + " " + headlineYellow;
    let size = fitText(ctx, combined, 1080, fontSize, 38);
    ctx.font = `800 ${size}px "Noto Sans Bengali", sans-serif`;
    const whiteLines = wrapLines(ctx, headlineWhite, 1080);
    const yellowLines = wrapLines(ctx, headlineYellow, 1080);
    const totalLines = whiteLines.length + yellowLines.length;
    const lineH = size * 1.34;
    let y = 950 + (3 - Math.min(totalLines, 3)) * 20;
    whiteLines.slice(0, 2).forEach(line => {
      ctx.fillStyle = "#fff";
      ctx.fillText(line, 600, y);
      y += lineH;
    });
    yellowLines.slice(0, 2).forEach(line => {
      ctx.fillStyle = "#ffe21c";
      ctx.fillText(line, 600, y);
      y += lineH;
    });

    // Footer strip.
    ctx.fillStyle = "#80564b";
    ctx.fillRect(0, 1182, W, 36);
    ctx.fillStyle = "#fff";
    ctx.font = `700 ${footerSize}px "Noto Sans Bengali", sans-serif`;
    ctx.textAlign = "center";
    ctx.fillText(footer, 600, 1211);
  }

  function addImages(e) {
    const selected = Array.from(e.target.files || []);
    const slots = Math.max(0, 4 - images.length);
    const next = selected.slice(0, slots).map(file => ({ name: file.name, url: URL.createObjectURL(file) }));
    setImages(prev => [...prev, ...next].slice(0, 4));
    e.target.value = "";
  }
  function removeImage(index) {
    setImages(prev => {
      const removed = prev[index];
      if (removed) URL.revokeObjectURL(removed.url);
      return prev.filter((_, i) => i !== index);
    });
  }
  function download() {
    draw();
    const a = document.createElement("a");
    a.download = "sylhet5-photo-card.jpg";
    a.href = canvasRef.current.toDataURL("image/jpeg", 0.97);
    a.click();
  }

  return <div className="app">
    <header className="topbar">
      <div className="brand"><span className="brand-no">৫</span><div><strong>সিলেট-৫</strong><small>PHOTO CARD MAKER</small></div></div>
      <span className="team-tag">নিজস্ব টিম</span>
    </header>
    <main>
      <section className="page-title">
        <div><span className="eyebrow">NEWSROOM STUDIO</span><h1>নিজস্ব ফটোকার্ড তৈরি করুন</h1><p>আপনার নির্ধারিত ডিজাইন অপরিবর্তিত রেখে ছবি ও লেখা বদলান।</p></div>
      </section>
      <div className="layout">
        <section className="editor">
          <h2>ফটোকার্ডের তথ্য</h2>
          <label>উপরের ছবি <small>· একটি ছবি ডিফল্ট, প্রয়োজনে সর্বোচ্চ ৪টি</small></label>
          <div className="upload-box"><ImagePlus size={21}/><strong>ছবি যোগ করুন</strong><span>JPG / PNG · সর্বোচ্চ ৪টি</span><input type="file" accept="image/*" multiple onChange={addImages} disabled={images.length >= 4}/></div>
          {images.map((img, i) => <div className="image-item" key={img.url}><img src={img.url}/><span>{img.name}</span><button onClick={() => removeImage(i)} aria-label="ছবি মুছুন"><Trash2 size={16}/></button></div>)}

          <label>ছোট পরিচিতিমূলক লাইন</label>
          <textarea rows="2" value={intro} onChange={e => setIntro(e.target.value)} placeholder="যেমন: স্থানীয় সূত্রে জানা গেছে"/>

          <label>মূল শিরোনাম — সাদা অংশ</label>
          <textarea rows="2" value={headlineWhite} onChange={e => setHeadlineWhite(e.target.value)}/>
          <label>মূল শিরোনাম — হলুদ অংশ</label>
          <textarea rows="2" value={headlineYellow} onChange={e => setHeadlineYellow(e.target.value)}/>

          <label>লোগোর লেখা</label>
          <input value={logoText} onChange={e => setLogoText(e.target.value)}/>
          <label>নিচের ফুটার</label>
          <input value={footer} onChange={e => setFooter(e.target.value)}/>

          <label className="date-label"><CalendarDays size={15}/> তারিখ</label>
          <input value={date} onChange={e => setDate(e.target.value)}/>
          <label className="check"><input type="checkbox" checked={showDate} onChange={e => setShowDate(e.target.checked)}/> কার্ডে তারিখ দেখান</label>

          <label>শিরোনামের আকার <b>{fontSize}px</b></label>
          <input type="range" min="38" max="82" value={fontSize} onChange={e => setFontSize(+e.target.value)}/>
          <label>ছোট লাইনের আকার <b>{introSize}px</b></label>
          <input type="range" min="24" max="44" value={introSize} onChange={e => setIntroSize(+e.target.value)}/>
          <label>ফুটারের আকার <b>{footerSize}px</b></label>
          <input type="range" min="22" max="42" value={footerSize} onChange={e => setFooterSize(+e.target.value)}/>

          <button className="download" onClick={download}><Download size={19}/> JPG ডাউনলোড করুন</button>
        </section>
        <section className="preview">
          <div className="preview-head"><div><h2>লাইভ প্রিভিউ</h2><p>আপনার মূল ডিজাইনের অনুপাত অনুসরণ করা হয়েছে</p></div><span>1200 × 1218 px</span></div>
          <div className="canvas-shell"><canvas ref={canvasRef} width={W} height={H}/></div>
          <p className="tip">ছবি, শিরোনাম ও ফুটার ঠিক আছে কি না দেখে ডাউনলোড করুন।</p>
        </section>
      </div>
    </main>
    <footer className="site-footer">© {new Date().getFullYear()} সিলেট-৫ · নিজস্ব ফটোকার্ড স্টুডিও</footer>
  </div>;
}

createRoot(document.getElementById("root")).render(<App/>);
