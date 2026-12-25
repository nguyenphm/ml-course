/** Repo công khai của khóa học; Colab mở thẳng notebook từ đây. */
export const REPO = 'nguyenphm/ml-course'
export const SITE_URL = 'https://nguyenphm.github.io/ml-course/'

export const colabUrl = (slug: string): string => `https://colab.research.google.com/github/${REPO}/blob/main/notebooks/${slug}.ipynb`
