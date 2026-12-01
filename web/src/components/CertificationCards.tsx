import { useState } from 'react';
import { Award, Cloud, Container, ExternalLink, Terminal } from 'lucide-react';
import type { Certification } from '../data/portfolio';

function CertificatePreview({ certificate }: { certificate: Certification }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="game-certificate-preview">
      {failed ? (
        <div className="game-certificate-fallback">
          <Award size={40} aria-hidden="true" />
          <span>Boot.dev / {certificate.title}</span>
          <span>View the original certificate on Boot.dev</span>
        </div>
      ) : (
        <img
          src={`https://api.boot.dev/v1/static/certificate/${certificate.id}`}
          alt={`Boot.dev ${certificate.title} certificate`}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}

export default function CertificationCards({
  certifications,
}: {
  certifications: Certification[];
}) {
  const icons = { Systems: Terminal, Cloud, Containers: Container };

  return (
    <div className="game-certificate-grid">
      {certifications.map((certificate) => {
        const Icon = icons[certificate.topic as keyof typeof icons] ?? Award;

        return (
          <a
            key={certificate.id}
            className="game-certificate"
            href={`https://www.boot.dev/certificates/${certificate.id}`}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`View ${certificate.title} certificate on Boot.dev (opens in a new tab)`}
          >
            <div className="game-certificate-tab">
              <Icon size={16} aria-hidden="true" />
              {certificate.topic}
            </div>
            <div className="game-certificate-body">
              <CertificatePreview certificate={certificate} />
              <div className="game-certificate-copy">
                <span className="game-certificate-issuer">BOOT.DEV / COURSE CERTIFICATE</span>
                <h3>{certificate.title}</h3>
                <p>{certificate.description}</p>
                <span className="game-certificate-link">
                  View certificate <ExternalLink size={16} aria-hidden="true" />
                </span>
              </div>
            </div>
          </a>
        );
      })}
    </div>
  );
}
