import http from 'http';

http.get('http://localhost:3000/_next/static/chunks/3ymyzq67gbk4l.css', (res) => {
  let css = '';
  res.on('data', c => css += c);
  res.on('end', () => {
    console.log('CSS size:', css.length);
    
    // Check for container
    const lines = css.split('}');
    const containerRules = lines.filter(l => l.includes('.container'));
    console.log('Container rules count:', containerRules.length);
    containerRules.forEach(r => console.log('-->', r.trim()));

    // Check for main-wrapper
    const mwRules = lines.filter(l => l.includes('main-wrapper'));
    console.log('main-wrapper rules count:', mwRules.length);
    mwRules.forEach(r => console.log('-->', r.trim()));
  });
});
