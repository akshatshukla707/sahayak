const test=require('node:test');const assert=require('node:assert/strict');
const {robotsAllowed}=require('../src/lib/ingestion/robots.cjs');
test('robots blocks denied paths and allows explicit longer exception',()=>{const p='User-agent: *\nDisallow: /private\nAllow: /private/public';assert.equal(robotsAllowed(p,'/private/file'),false);assert.equal(robotsAllowed(p,'/private/public/page'),true);});
test('robots supports wildcard and end anchors',()=>{assert.equal(robotsAllowed('User-agent: *\nDisallow: /*.pdf$','/guide.pdf'),false);assert.equal(robotsAllowed('User-agent: *\nDisallow: /*.pdf$','/guide.pdf/more'),true);});
test('robots empty restriction allows retrieval',()=>{assert.equal(robotsAllowed('User-agent: *\nDisallow:','/schemes'),true);});
test('robots respects explicit crawler block',()=>{assert.equal(robotsAllowed('User-agent: Firecrawl\nDisallow: /','/schemes'),false);});
