import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

// ─── Helpers ─────────────────────────────────────────────────────────────────

/** Simple slugify — mirrors the client-side util so slugs are consistent. */
function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')   // strip non-word chars
    .replace(/[\s_]+/g, '-')    // spaces → dashes
    .replace(/--+/g, '-')       // collapse repeated dashes
}

/** Log a section header so the terminal output is easy to scan. */
function section(title: string) {
  console.log(`\n${'─'.repeat(50)}`)
  console.log(`  ${title}`)
  console.log('─'.repeat(50))
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function main() {
  console.log('🌱  Starting database seed…')

  // ── 1. Users ──────────────────────────────────────────────────────────────
  section('1 / 7  Users')

  const passwordHash = await bcrypt.hash('password123', 10)

  const admin = await prisma.user.upsert({
    where: { email: 'admin@oushifoundation.com' },
    update: {},
    create: {
      email: 'admin@oushifoundation.com',
      passwordHash,
      name: 'Admin User',
      role: 'ADMIN',
    },
  })
  console.log(`  ✔ admin       — ${admin.email}`)

  const superAdmin = await prisma.user.upsert({
    where: { email: 'super@oushifoundation.com' },
    update: {},
    create: {
      email: 'super@oushifoundation.com',
      passwordHash,
      name: 'Super Admin',
      role: 'SUPER_ADMIN',
    },
  })
  console.log(`  ✔ super-admin — ${superAdmin.email}`)

  // ── 2. Categories ─────────────────────────────────────────────────────────
  section('2 / 7  Categories')

  // Root categories
  const catFiqh = await prisma.category.upsert({
    where: { slug: 'fiqh' },
    update: {},
    create: {
      name: 'Fiqh',
      slug: 'fiqh',
      description: 'Islamic jurisprudence covering rulings on worship and daily life.',
    },
  })

  const catAqeedah = await prisma.category.upsert({
    where: { slug: 'aqeedah' },
    update: {},
    create: {
      name: 'Aqeedah',
      slug: 'aqeedah',
      description: 'Islamic creed and matters of belief.',
    },
  })

  const catSeerah = await prisma.category.upsert({
    where: { slug: 'seerah' },
    update: {},
    create: {
      name: 'Seerah',
      slug: 'seerah',
      description: 'Biography of the Prophet Muhammad ﷺ.',
    },
  })

  const catTazkiyah = await prisma.category.upsert({
    where: { slug: 'tazkiyah' },
    update: {},
    create: {
      name: 'Tazkiyah',
      slug: 'tazkiyah',
      description: 'Spiritual purification and self-development.',
    },
  })

  console.log(`  ✔ Root: ${catFiqh.name}, ${catAqeedah.name}, ${catSeerah.name}, ${catTazkiyah.name}`)

  // Sub-categories (children of Fiqh)
  const catSalah = await prisma.category.upsert({
    where: { slug: 'fiqh-salah' },
    update: {},
    create: {
      name: 'Salah',
      slug: 'fiqh-salah',
      description: 'Rulings related to the five daily prayers.',
      parentId: catFiqh.id,
    },
  })

  const catZakat = await prisma.category.upsert({
    where: { slug: 'fiqh-zakat' },
    update: {},
    create: {
      name: 'Zakat',
      slug: 'fiqh-zakat',
      description: 'Rulings on obligatory almsgiving.',
      parentId: catFiqh.id,
    },
  })

  const catFasting = await prisma.category.upsert({
    where: { slug: 'fiqh-fasting' },
    update: {},
    create: {
      name: 'Fasting',
      slug: 'fiqh-fasting',
      description: 'Rulings on fasting in Ramadan and beyond.',
      parentId: catFiqh.id,
    },
  })

  // Sub-categories (children of Aqeedah)
  const catTawhid = await prisma.category.upsert({
    where: { slug: 'aqeedah-tawhid' },
    update: {},
    create: {
      name: 'Tawhid',
      slug: 'aqeedah-tawhid',
      description: 'The oneness of Allah.',
      parentId: catAqeedah.id,
    },
  })

  console.log(`  ✔ Sub-categories: ${catSalah.name}, ${catZakat.name}, ${catFasting.name}, ${catTawhid.name}`)

  // ── 3. Articles ───────────────────────────────────────────────────────────
  section('3 / 7  Articles')

  const articlesData = [
    {
      title: 'Understanding the Five Pillars of Islam',
      excerpt: 'A comprehensive introduction to the five pillars that form the foundation of Muslim practice.',
      content: '<p>The five pillars of Islam are the core beliefs and practices that every Muslim must follow...</p><p>They are: Shahada, Salah, Zakat, Sawm, and Hajj.</p>',
      published: true,
      categoryIds: [catFiqh.id, catAqeedah.id],
      seoTitle: 'Five Pillars of Islam — A Complete Guide',
      seoDesc: 'Learn about the five pillars of Islam and their significance in Muslim daily life.',
      seoKeywords: 'five pillars, Islam, Shahada, Salah, Zakat, Sawm, Hajj',
    },
    {
      title: 'The Importance of Salah in Daily Life',
      excerpt: 'Exploring why the five daily prayers are central to a Muslim\'s connection with Allah.',
      content: '<p>Salah is the second pillar of Islam and is described as the backbone of the religion...</p>',
      published: true,
      categoryIds: [catSalah.id],
      seoTitle: 'Importance of Salah in Islam',
      seoDesc: 'Discover the spiritual and practical importance of performing the five daily prayers.',
      seoKeywords: 'Salah, prayer, Islam, five daily prayers',
    },
    {
      title: 'Zakat: Purifying Your Wealth',
      excerpt: 'How Zakat purifies wealth and strengthens the Muslim community through obligatory charity.',
      content: '<p>Zakat is one of the five pillars of Islam, obligatory on every Muslim who meets the nisab threshold...</p>',
      published: true,
      categoryIds: [catZakat.id],
      seoTitle: 'Zakat — Purifying Your Wealth in Islam',
      seoDesc: 'Understand what Zakat is, who must pay it, and how it benefits the community.',
      seoKeywords: 'Zakat, charity, Islam, nisab, wealth purification',
    },
    {
      title: 'An Introduction to Islamic Creed (Aqeedah)',
      excerpt: 'Foundations of Islamic belief covering the six pillars of Iman.',
      content: '<p>Aqeedah refers to the core beliefs that every Muslim must hold...</p>',
      published: false, // draft — intentionally unpublished to test filtering
      categoryIds: [catAqeedah.id, catTawhid.id],
      seoTitle: 'Islamic Creed (Aqeedah) Explained',
      seoDesc: 'A beginner-friendly introduction to the six pillars of Iman and Islamic theology.',
      seoKeywords: 'Aqeedah, Iman, Islamic belief, Tawhid',
    },
    {
      title: 'The Life of the Prophet Muhammad ﷺ',
      excerpt: 'A brief overview of the Seerah — the life and legacy of the final Messenger.',
      content: '<p>The Prophet Muhammad ﷺ was born in Makkah in 570 CE...</p>',
      published: true,
      categoryIds: [catSeerah.id],
      seoTitle: 'Life of Prophet Muhammad ﷺ — Seerah Overview',
      seoDesc: 'Explore the key events in the life of Prophet Muhammad ﷺ from birth to his passing.',
      seoKeywords: 'Seerah, Prophet Muhammad, Islam, biography',
    },
  ]

  for (const article of articlesData) {
    const { categoryIds, ...fields } = article
    const slug = slugify(fields.title)

    const created = await prisma.article.upsert({
      where: { slug },
      update: {},
      create: {
        ...fields,
        slug,
        publishedAt: fields.published ? new Date() : null,
        categories: {
          create: categoryIds.map((categoryId) => ({ categoryId })),
        },
      },
    })
    console.log(`  ✔ [${created.published ? 'published' : 'draft   '}]  ${created.title}`)
  }

  // ── 4. Fatawa ─────────────────────────────────────────────────────────────
  section('4 / 7  Fatawa')

  const fatawawData = [
    {
      title: 'Is it permissible to pray with shoes on?',
      question: '<p>Can a person pray Salah while wearing shoes? I have heard different opinions on this matter.</p>',
      answer: '<p>It is permissible to pray with shoes on provided they are clean and free of impurities. The Prophet ﷺ prayed with his shoes on and also removed them when informed of impurity on them.</p>',
      scholar: 'Sheikh Ibn Baz',
      published: true,
      categoryIds: [catSalah.id, catFiqh.id],
      seoTitle: 'Is Praying With Shoes Permissible?',
      seoDesc: 'Islamic ruling on praying while wearing shoes, with evidence from the Sunnah.',
      seoKeywords: 'Salah, shoes, prayer, Islamic ruling',
    },
    {
      title: 'What is the nisab threshold for Zakat?',
      question: '<p>How do I calculate whether my savings have reached the nisab threshold for Zakat?</p>',
      answer: '<p>The nisab for gold is 85 grams and for silver is 595 grams. If your savings — when converted — equal or exceed the lower of the two thresholds and have been held for one lunar year, Zakat becomes due at 2.5%.</p>',
      scholar: 'Mufti Menk',
      published: true,
      categoryIds: [catZakat.id],
      seoTitle: 'Nisab Threshold for Zakat Explained',
      seoDesc: 'How to calculate the nisab for Zakat on savings, gold, and silver.',
      seoKeywords: 'Zakat, nisab, gold, silver, 2.5%',
    },
    {
      title: 'Can I break my fast if I feel extremely unwell?',
      question: '<p>I am fasting in Ramadan but I am feeling very ill. Am I allowed to break my fast?</p>',
      answer: '<p>Yes. Allah has permitted the sick to break their fast. You must make up the missed day (qada) after Ramadan when you have recovered.</p>',
      scholar: 'Sheikh Salih al-Munajjid',
      published: true,
      categoryIds: [catFasting.id, catFiqh.id],
      seoTitle: 'Breaking the Fast Due to Illness',
      seoDesc: 'Ruling on breaking the Ramadan fast due to illness and the obligation to make it up.',
      seoKeywords: 'fasting, Ramadan, illness, break fast, qada',
    },
    {
      title: 'Does doubting Tawhid invalidate one\'s Islam?',
      question: '<p>If someone has passing doubts about the oneness of Allah, does that make them a non-Muslim?</p>',
      answer: '<p>Passing waswas (whispers) that one immediately rejects do not invalidate one\'s Islam. The Prophet ﷺ informed the companions that such whispers are a sign of firm faith since Shaytan attacks those who resist him.</p>',
      scholar: 'Sheikh Ibn Uthaymeen',
      published: false, // draft
      categoryIds: [catTawhid.id, catAqeedah.id],
      seoTitle: 'Does Doubt About Tawhid Invalidate Islam?',
      seoDesc: 'Scholarly ruling on passing doubts about the oneness of Allah and their effect on one\'s faith.',
      seoKeywords: 'Tawhid, doubt, faith, waswas, Islam',
    },
  ]

  for (const fatwa of fatawawData) {
    const { categoryIds, ...fields } = fatwa
    const slug = slugify(fields.title)

    const created = await prisma.fatwa.upsert({
      where: { slug },
      update: {},
      create: {
        ...fields,
        slug,
        publishedAt: fields.published ? new Date() : null,
        categories: {
          create: categoryIds.map((categoryId) => ({ categoryId })),
        },
      },
    })
    console.log(`  ✔ [${created.published ? 'published' : 'draft   '}]  ${created.title}`)
  }

  // ── 5. Books (free PDF library) ───────────────────────────────────────────
  section('5 / 7  Books')

  const booksData = [
    {
      title: 'Riyad al-Salihin',
      author: 'Imam al-Nawawi',
      description: '<p>A comprehensive collection of hadiths on Islamic manners, etiquette, and acts of worship.</p>',
      pdfUrl: 'https://cdn.oushifoundation.com/books/riyad-al-salihin.pdf',
      coverImage: 'https://cdn.oushifoundation.com/covers/riyad-al-salihin.jpg',
      published: true,
      categoryIds: [catFiqh.id, catTazkiyah.id],
      seoTitle: 'Riyad al-Salihin — Free PDF Download',
      seoDesc: 'Download Riyad al-Salihin by Imam al-Nawawi — a classic collection of prophetic hadith.',
      seoKeywords: 'Riyad al-Salihin, Nawawi, hadith, free PDF',
    },
    {
      title: 'The Fundamentals of Tawhid',
      author: 'Dr. Bilal Philips',
      description: '<p>An accessible academic introduction to the oneness of Allah covering all three categories of Tawhid.</p>',
      pdfUrl: 'https://cdn.oushifoundation.com/books/fundamentals-of-tawhid.pdf',
      coverImage: 'https://cdn.oushifoundation.com/covers/fundamentals-of-tawhid.jpg',
      published: true,
      categoryIds: [catTawhid.id, catAqeedah.id],
      seoTitle: 'The Fundamentals of Tawhid — Free PDF',
      seoDesc: 'Free download of The Fundamentals of Tawhid by Dr. Bilal Philips.',
      seoKeywords: 'Tawhid, Bilal Philips, Aqeedah, free PDF',
    },
    {
      title: 'Sealed Nectar (Al-Raheeq Al-Makhtum)',
      author: 'Safi-ur-Rahman al-Mubarakpuri',
      description: '<p>Award-winning biography of the Prophet Muhammad ﷺ — clear, detailed, and well-sourced.</p>',
      pdfUrl: 'https://cdn.oushifoundation.com/books/sealed-nectar.pdf',
      coverImage: 'https://cdn.oushifoundation.com/covers/sealed-nectar.jpg',
      published: true,
      categoryIds: [catSeerah.id],
      seoTitle: 'Sealed Nectar — Seerah of Prophet Muhammad ﷺ',
      seoDesc: 'Download the Sealed Nectar, the award-winning Seerah of the Prophet Muhammad ﷺ.',
      seoKeywords: 'Sealed Nectar, Seerah, Prophet Muhammad, biography, PDF',
    },
    {
      title: 'Purification of the Soul',
      author: 'Ibn Qayyim al-Jawziyyah (abridged)',
      description: '<p>A timeless guide to spiritual purification, tawbah, and closeness to Allah.</p>',
      pdfUrl: 'https://cdn.oushifoundation.com/books/purification-of-soul.pdf',
      coverImage: null,
      published: false, // pending review
      categoryIds: [catTazkiyah.id],
      seoTitle: 'Purification of the Soul — Ibn Qayyim',
      seoDesc: 'Free PDF of Purification of the Soul, the classic work on tazkiyah by Ibn Qayyim.',
      seoKeywords: 'Ibn Qayyim, tazkiyah, soul, tawbah, PDF',
    },
  ]

  for (const book of booksData) {
    const { categoryIds, ...fields } = book
    const slug = slugify(fields.title)

    const created = await prisma.book.upsert({
      where: { slug },
      update: {},
      create: {
        ...fields,
        slug,
        categories: {
          create: categoryIds.map((categoryId) => ({ categoryId })),
        },
      },
    })
    console.log(`  ✔ [${created.published ? 'published' : 'draft   '}]  ${created.title}`)
  }

  // ── 6. BookShop items (paid physical/digital books) ───────────────────────
  section('6 / 7  BookShop items')

  const shopItems = [
    {
      title: 'Don\'t Be Sad',
      author: 'Dr. Aaidh al-Qarni',
      description: '<p>A beloved bestseller offering Islamic guidance on overcoming sadness and finding inner peace.</p>',
      price: '12.99',
      coverImage: 'https://cdn.oushifoundation.com/shop/dont-be-sad.jpg',
      inStock: true,
      published: true,
      seoTitle: 'Don\'t Be Sad — Dr. Aaidh al-Qarni',
      seoDesc: 'Buy Don\'t Be Sad — an uplifting Islamic guide to happiness and overcoming grief.',
    },
    {
      title: 'In the Footsteps of the Prophet',
      author: 'Tariq Ramadan',
      description: '<p>A deeply humanising portrait of the Prophet ﷺ drawing on both classical sources and modern reflection.</p>',
      price: '15.50',
      coverImage: 'https://cdn.oushifoundation.com/shop/footsteps-prophet.jpg',
      inStock: true,
      published: true,
      seoTitle: 'In the Footsteps of the Prophet — Tariq Ramadan',
      seoDesc: 'Order In the Footsteps of the Prophet by Tariq Ramadan — a moving Seerah for modern readers.',
    },
    {
      title: 'Reclaim Your Heart',
      author: 'Yasmin Mogahed',
      description: '<p>A guide to breaking free from the attachments of this dunya and returning the heart to Allah.</p>',
      price: '11.00',
      coverImage: 'https://cdn.oushifoundation.com/shop/reclaim-your-heart.jpg',
      inStock: false, // out of stock — for testing the inStock filter
      published: true,
      seoTitle: 'Reclaim Your Heart — Yasmin Mogahed',
      seoDesc: 'Buy Reclaim Your Heart by Yasmin Mogahed — a guide to spiritual freedom.',
    },
    {
      title: 'Islamic Finance Principles',
      author: 'Dr. Muhammad Imran Usmani',
      description: '<p>An authoritative introduction to halal finance, banking, and Shariah-compliant investing.</p>',
      price: '24.99',
      coverImage: null,
      inStock: true,
      published: false, // not yet live
      seoTitle: 'Islamic Finance Principles — Dr. Usmani',
      seoDesc: 'Comprehensive textbook on Islamic finance and Shariah-compliant banking.',
    },
  ]

  for (const item of shopItems) {
    const slug = slugify(item.title)

    const created = await prisma.bookShopItem.upsert({
      where: { slug },
      update: {},
      create: { ...item, slug, price: parseFloat(item.price) },
    })
    console.log(`  ✔ [${created.published ? 'published' : 'draft   '}]  ${created.title}  ($${created.price})`)
  }

  // ── 7. Q&A pairs ─────────────────────────────────────────────────────────
  section('7 / 7  Q&A')

  const qaData = [
    {
      question: 'What is the difference between Fard and Sunnah prayers?',
      answer: 'Fard (obligatory) prayers are the five daily prayers that every Muslim must perform. Missing them without excuse is sinful. Sunnah prayers are voluntary additional prayers performed by the Prophet ﷺ; missing them does not incur sin but performing them earns additional reward.',
      published: true,
    },
    {
      question: 'How do I perform Wudu correctly?',
      answer: 'Wudu involves: (1) intention (niyyah), (2) washing both hands three times, (3) rinsing the mouth three times, (4) sniffing water into the nose three times, (5) washing the face three times, (6) washing arms up to elbows three times, (7) wiping the head once, (8) wiping the ears, and (9) washing both feet up to the ankles three times.',
      published: true,
    },
    {
      question: 'Can I read the Quran without Wudu?',
      answer: 'The majority scholarly opinion is that touching the physical Mushaf (Quran) requires Wudu. However, reading Quran from memory or from a screen (phone/tablet) without Wudu is permitted according to many contemporary scholars.',
      published: true,
    },
    {
      question: 'Is music halal or haram in Islam?',
      answer: 'This is a matter of scholarly difference. The majority traditional view holds that musical instruments are impermissible. A minority contemporary view permits music that does not contain inappropriate lyrics. It is advisable to consult a qualified scholar regarding specific situations.',
      published: false, // pending editorial review
    },
    {
      question: 'What is the ruling on investing in the stock market?',
      answer: 'Investing in stocks of companies whose core business is halal is generally permissible. Shares in companies dealing in alcohol, pork, interest-based finance, or weapons are not permissible. Screening tools such as Zoya or Islamicly can assist in identifying Shariah-compliant stocks.',
      published: true,
    },
  ]

  for (const qa of qaData) {
    // Q&A has no unique slug — use the question text as a deduplication key
    const existing = await prisma.qA.findFirst({ where: { question: qa.question } })
    if (!existing) {
      const created = await prisma.qA.create({ data: qa })
      console.log(`  ✔ [${created.published ? 'published' : 'draft   '}]  ${created.question.slice(0, 60)}…`)
    } else {
      console.log(`  – [skipped — already exists]  ${qa.question.slice(0, 60)}…`)
    }
  }

  // ── Done ──────────────────────────────────────────────────────────────────
  console.log('\n✅  Seed complete!\n')
  console.log('  Summary:')
  console.log(`    Users        : ${await prisma.user.count()}`)
  console.log(`    Categories   : ${await prisma.category.count()}`)
  console.log(`    Articles     : ${await prisma.article.count()}`)
  console.log(`    Fatawa       : ${await prisma.fatwa.count()}`)
  console.log(`    Books        : ${await prisma.book.count()}`)
  console.log(`    BookShop     : ${await prisma.bookShopItem.count()}`)
  console.log(`    Q&A          : ${await prisma.qA.count()}`)
  console.log('')
}

// ─── Bootstrap ────────────────────────────────────────────────────────────────

main()
  .catch((err) => {
    console.error('❌  Seed failed:', err)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
