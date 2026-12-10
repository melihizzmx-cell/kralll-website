import { categoryColors } from "./categories"
import { projects } from "./projects"

const brandsById = new Map()
for (const project of projects) {
  const { brandId, brand, accentColor } = project
  if (!brandId) continue
  if (!brandsById.has(brandId)) {
    brandsById.set(brandId, { id: brandId, name: brand, accentColor, projects: [] })
  }
  brandsById.get(brandId).projects.push(project)
}

export const brands = [...brandsById.values()]
export const otherProjects = projects.filter(project => !project.brandId)
export const discoveryMenus = new Map([
  ["#dizin", { title: "Dizin" }],
  ["#isler", { title: "İşler", parent: "#dizin", accentColor: categoryColors["selected-works"] }],
  ["#markalar", { title: "Markalar", parent: "#isler", accentColor: categoryColors["selected-works"] }],
  ["#diger-isler", { title: "Diğer işler", parent: "#dizin" }],
  ["#motion", { title: "Motion", parent: "#dizin", accentColor: categoryColors.motion }],
  ["#image-direction", { title: "Image Direction", parent: "#dizin", accentColor: categoryColors["image-direction"] }],
  ...brands.map(brand => [`#marka/${brand.id}`, {
    title: brand.name, parent: "#markalar", accentColor: brand.accentColor, brand,
  }]),
])
