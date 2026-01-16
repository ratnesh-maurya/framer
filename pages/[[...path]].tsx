import { GetServerSideProps } from 'next';
import { useEffect } from 'react';

const TARGET_URL = 'https://ratnesh.framer.website';
const TARGET_DOMAIN = 'ratnesh.framer.website';

export const getServerSideProps: GetServerSideProps = async (context) => {
  const pathArray = context.params?.path as string[] | undefined;
  const path = pathArray && pathArray.length > 0 ? '/' + pathArray.join('/') : '/';
  
  const queryString = Object.keys(context.query)
    .filter(key => key !== 'path')
    .map(key => `${key}=${encodeURIComponent(context.query[key] as string)}`)
    .join('&');
  
  const targetUrl = `${TARGET_URL}${path}${queryString ? '?' + queryString : ''}`;

  try {
    const response = await fetch(targetUrl, {
      headers: {
        'user-agent': 'Next.js Proxy',
        'accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'accept-language': 'en-US,en;q=0.9',
        'referer': TARGET_URL,
      },
      redirect: 'follow',
    });

    if (!response.ok) {
      return {
        notFound: true,
      };
    }

    const html = await response.text();
    
    // Rewrite URLs: internal links stay relative, external links open in new tab
    let rewrittenHtml = html.replace(/https:\/\/ratnesh\.framer\.website(\/)?/g, '/');
    
    // Find all anchor tags and modify external links
    rewrittenHtml = rewrittenHtml.replace(
      /<a\s+([^>]*href=["']([^"']+)["'][^>]*)>/gi,
      (match, attributes, href) => {
        // Check if it's an external link
        const isExternal = 
          (href.startsWith('http://') || href.startsWith('https://')) &&
          !href.includes(TARGET_DOMAIN) &&
          !href.startsWith('/') &&
          !href.startsWith('#');
        
        if (isExternal) {
          // Add target="_blank" and rel if not already present
          if (!attributes.includes('target=')) {
            attributes += ' target="_blank"';
          }
          if (!attributes.includes('rel=')) {
            attributes += ' rel="noopener noreferrer"';
          }
        }
        return `<a ${attributes}>`;
      }
    );

    return {
      props: {
        html: rewrittenHtml,
      },
    };
  } catch (error) {
    console.error('Proxy error:', error);
    return {
      notFound: true,
    };
  }
};

interface ProxyPageProps {
  html: string;
}

export default function ProxyPage({ html }: ProxyPageProps) {
  useEffect(() => {
    // Parse HTML and update head elements
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');
    
    // Update title
    if (doc.title) {
      document.title = doc.title;
    }
    
    // Update/add head elements (meta, links, scripts, styles)
    Array.from(doc.head.children).forEach((element) => {
      const tagName = element.tagName.toLowerCase();
      let existing: Element | null = null;
      
      // Try to find existing element by ID first
      if (element.id) {
        existing = document.head.querySelector(`#${element.id}`);
      }
      
      // If not found and has class, try by class
      if (!existing && element.className && typeof element.className === 'string') {
        const firstClass = element.className.split(' ')[0];
        if (firstClass) {
          existing = document.head.querySelector(`${tagName}.${firstClass}`);
        }
      }
      
      // For scripts and links, check by src/href
      if (!existing && (tagName === 'script' || tagName === 'link')) {
        const src = element.getAttribute('src') || element.getAttribute('href');
        if (src) {
          existing = document.head.querySelector(`${tagName}[src="${src}"], ${tagName}[href="${src}"]`);
        }
      }
      
      // Only add if it doesn't exist (except for meta tags which we always add)
      if (!existing || tagName === 'meta') {
        const clone = element.cloneNode(true) as HTMLElement;
        document.head.appendChild(clone);
      }
    });
  }, [html]);

  // Extract body content
  const bodyMatch = html.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  const bodyContent = bodyMatch ? bodyMatch[1] : html;

  return (
    <div 
      dangerouslySetInnerHTML={{ __html: bodyContent }}
      style={{
        width: '100%',
        minHeight: '100vh',
        margin: 0,
        padding: 0,
      }}
    />
  );
}
