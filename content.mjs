// Everything the visitor reads or sees is set here.
// Change it, drop new pictures in site/images/, then run:  node build.mjs
export default {
  // true shows a small "sample pictures" line in the footer and asks search engines
  // to skip the site. Set to false at launch.
  draft: true,

  // the site's full address, with a slash at the end. Change it when the domain is ready.
  url: 'https://akhastaf.github.io/tfaya-portfolio/',
  shareImage: 'share.jpg', // shown when the link is sent on WhatsApp or social media, 1200 x 630

  name: 'Tfaya',
  lang: 'en',
  description: 'Portfolio of Tfaya: illustration, sketchbooks and prints in soft colours.',
  email: 'hello@example.com', // waiting for the domain name
  social: [
    { name: 'Instagram', url: 'https://www.instagram.com/' },
    { name: 'LinkedIn', url: 'https://www.linkedin.com/' },
  ],

  home: {
    // any wide picture works; keep its top half calm so the text stays readable
    image: 'hero.webp',
    imageSmall: 'hero-small.webp',
    focus: '28%', // which part to keep on a phone: 0% is the left edge, 100% the right
    text: 'Tfaya draws everyday life in soft colours: rooftops, kitchens, cats and the people in between.',
    button: 'See the work',
    workTitle: 'Work',
    workText: 'Open a window to see what is inside.',
  },

  // One entry = one window on the home page + one page. Add or remove as many as needed.
  categories: [
    {
      slug: 'illustration', title: 'Illustration', page: '#f9e3a6', shutter: '#8fb7dc', cover: 'bread.webp',
      text: 'Painted scenes of streets, tables and small daily rituals.',
      works: [
        { image: 'bread.webp', title: 'Bread for the oven', note: 'Gouache' },
        { image: 'taxi.webp', title: 'Everything on the roof', note: 'Gouache' },
        { image: 'tea.webp', title: 'Tea at four', note: 'Gouache' },
        { image: 'steps.webp', title: 'The cats’ staircase', note: 'Gouache' },
      ],
    },
    {
      slug: 'sketchbook', title: 'Sketchbook', page: '#c5daf0', shutter: '#f2a79b', cover: 'pots.webp',
      text: 'Pages in coloured pencil, drawn from what is in front of me.',
      works: [
        { image: 'onions.webp', title: 'How to make tfaya', note: 'Coloured pencil' },
        { image: 'pots.webp', title: 'Balcony, four pots', note: 'Coloured pencil' },
        { image: 'cats.webp', title: 'Neighbourhood cats', note: 'Coloured pencil' },
      ],
    },
    {
      slug: 'prints', title: 'Prints', page: '#dccdec', shutter: '#a4cfb0', cover: 'sardines.webp',
      text: 'Three or four inks at a time, pulled by hand and never quite aligned.',
      works: [
        { image: 'sardines.webp', title: 'Seven sardines', note: 'Screenprint' },
        { image: 'oranges.webp', title: 'Orange branch', note: 'Screenprint' },
        { image: 'tiles.webp', title: 'Kitchen tiles', note: 'Screenprint' },
        { image: 'stork.webp', title: 'The stork is back', note: 'Screenprint' },
      ],
    },
  ],

  about: {
    page: '#bfd8ae', title: 'About', image: 'portrait.webp', imageAlt: 'Illustration of a person holding an open sketchbook in front of their face',
    text: [
      'This is where your story goes. Two or three sentences are enough: who you are, where you live and what you love to draw.',
      'Then a few lines about how you work: the materials on your table, what inspires you, and the kind of projects you would like people to ask you for.',
      'The picture beside this text can be a photo of you, of your hands at work or of your studio.',
    ],
    linkText: 'Say hello',
  },

  contact: {
    page: '#f8cdb8', title: 'Say hello', image: 'tea.webp', imageAlt: 'Painting of a teapot, two glasses of mint tea and three oranges',
    text: 'For a commission, a print or a question, write to me here.',
  },
};
