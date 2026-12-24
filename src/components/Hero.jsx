import { useState } from 'react';
import { FiArrowRight, FiFileText, FiCopy, FiCheck } from 'react-icons/fi';
import { FaGithub, FaLinkedin, FaInstagram } from 'react-icons/fa';
import '@fontsource-variable/manrope/index.css';
import './modern.css';

function Email() {
  const [copied, setCopied] = useState(false);
  const email = 'kamilikhith@gmail.com';
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = 'mailto:' + email;
    }
  };
  return (
    <button onClick={copy} title="Copy email address" aria-live="polite">
      {copied ? <><FiCheck /> Email copied</> : <>{email} <FiCopy /></>}
    </button>
  );
}

export default function Hero() {
  return (
    <section id="home" className="modern-home">
      <div className="container-md">
        <div className="modern-intro">
          <div className="modern-bio">
            <div className="modern-availability">
              <span /> Open to internships & freelance work
            </div>
            <h1>Kami Likhith<span>.</span></h1>
            <h2>Forward Deployed Engineer</h2>
            <p>I turn ideas into scalable websites, mobile apps and browser extensions, using AI to solve real-world problems and build products that make a meaningful impact.</p>
            <div className="modern-actions">
              <a href="#projects">View projects <FiArrowRight /></a>
              <a href="/resume.pdf" target="_blank" rel="noreferrer"><FiFileText /> Résumé</a>
            </div>
            <div className="modern-socials">
              <a href="https://github.com/likhith3035" target="_blank" rel="noreferrer" aria-label="GitHub"><FaGithub /></a>
              <a href="https://linkedin.com/in/likhith-kami" target="_blank" rel="noreferrer" aria-label="LinkedIn"><FaLinkedin /></a>
              <a href="https://www.instagram.com/lucky__likhith/" target="_blank" rel="noreferrer" aria-label="Instagram"><FaInstagram /></a>
              <Email />
            </div>
          </div>
          <div className="modern-portrait">
            <img width="768" height="1024" src="/likhith.webp" alt="Kami Likhith" fetchPriority="high" />
          </div>
        </div>
        <dl className="modern-results">
          <div><dt>AuraMusic downloads</dt><dd>150<span>+</span></dd></div>
          <div><dt>Hackathons & tech events</dt><dd>3<span>+</span></dd></div>
          <div><dt>IEEE chatbot buildathon</dt><dd>2nd place</dd></div>
        </dl>
      </div>
    </section>
  );
}
