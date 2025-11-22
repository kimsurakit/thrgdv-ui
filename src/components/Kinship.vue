<template>
  <div>
    <div ref="chartRef" class="dendrogram-heatmap"></div>
    <div class="legend" ref="legendRef"></div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch } from 'vue'
const { $d3: d3 } = useNuxtApp()

interface NodeData {
  name: string
  children?: NodeData[]
  values?: Record<string, number>
}

interface Margins {
  top: number
  right: number
  bottom: number
  left: number
}

// Props for configuration
const props = defineProps<{
  data: NodeData
  width?: number
  height?: number
  colorScheme?: string
}>()

const chartRef = ref<HTMLElement | null>(null)
const legendRef = ref<HTMLElement | null>(null)
const chart = ref<any>(null)

// Configuration constants
const margin: Margins = { top: 100, right: 50, bottom: 50, left: 0 }
const width = (props.width || 600) - margin.left - margin.right
const height = (props.height || 1000) - margin.top - margin.bottom
const dendrogramWidth = width / 8
const rectWidth = 25
const rectHeight = 25

const valueKeys = Array.from({ length: 12 }, (_, i) => 'value' + (i + 1))

// Custom layout function with improved typing
function customLayout(root: d3.HierarchyNode<NodeData>) {
  const maxDepth = Math.max(...root.descendants().map((d) => d.depth))

  root.descendants().forEach((d) => {
    if (d.data.values || (!d.children && !d.data.children)) {
      d.y = dendrogramWidth
    } else {
      d.y = (d.depth / maxDepth) * (dendrogramWidth * 0.8)
    }
  })

  const leaves = root.leaves()
  leaves.forEach((d, i) => {
    d.x = i * rectHeight + rectHeight / 2
  })

  root
    .descendants()
    .reverse()
    .forEach((d) => {
      if (d.children) {
        d.x = d3.mean(d.children, (child) => child.x) || 0
      }
    })

  return root
}

// Drawing functions
function drawDendrogramLinks(
  svg: d3.Selection<SVGGElement, unknown, null, undefined>,
  root: d3.HierarchyNode<NodeData>
) {
  // Side dendrogram links
  svg
    .selectAll('path.side-link')
    .data(root.descendants().slice(1))
    .enter()
    .append('path')
    .attr('class', 'side-link')
    .attr('d', (d) => {
      if (d.parent?.data.name === 'Root') {
        return `M${d.y},${d.x}V${d.parent.x}`
      } else {
        return `M${d.y},${d.x}H${d.parent ? (d.parent.y + d.y) / 2 : 0}V${d.parent?.x}H${d.parent
          ?.y}`
      }
    })
    .style('fill', 'none')
    .style('stroke', '#000')
    .style('stroke-width', 0.5)

  // Top dendrogram links
  svg
    .selectAll('path.top-link')
    .data(root.descendants().slice(1))
    .enter()
    .append('path')
    .attr('class', 'top-link')
    .attr('d', (d) => {
      if (d.parent?.data.name === 'Root') {
        return `M${-d.x},${d.y}H${-d.parent.x}`
      } else {
        return `M${-d.x},${d.y}V${d.parent ? (d.y + d.parent.y) / 2 : 0}H${-d.parent?.x}V${d.parent
          ?.y}`
      }
    })
    .attr('transform', `translate(${dendrogramWidth + rectWidth * 12}, ${-dendrogramWidth})`)
    .style('fill', 'none')
    .style('stroke', '#000')
    .style('stroke-width', 0.5)
}

function createColorScale(leafNodes: d3.HierarchyNode<NodeData>[]) {
  const allValues: number[] = []
  leafNodes.forEach((node) => {
    if (node.data.values) {
      valueKeys.forEach((key) => {
        allValues.push(node.data.values[key])
      })
    }
  })

  const minValue = d3.min(allValues) || 0
  const maxValue = d3.max(allValues) || 100

  return {
    scale: d3
      .scaleSequential()
      .domain([minValue, maxValue])
      .interpolator(props.colorScheme ? (d3 as any)[props.colorScheme] : d3.interpolateReds),
    minValue,
    maxValue
  }
}

function drawHeatmap(
  svg: d3.Selection<SVGGElement, unknown, null, undefined>,
  leafNodes: d3.HierarchyNode<NodeData>[],
  colorScale: d3.ScaleSequential<number, string>,
  minValue: number,
  maxValue: number
) {
  const heatmapData = leafNodes.map((d) => ({
    name: d.data.name,
    values: d.data.values
  }))

  const heatmapRows = svg
    .selectAll('.heatmap-row')
    .data(heatmapData)
    .enter()
    .append('g')
    .attr('class', 'heatmap-row')
    .attr('transform', (_, i) => `translate(${dendrogramWidth},${i * rectHeight})`)

  valueKeys.forEach((key, i) => {
    // Add rectangles
    heatmapRows
      .append('rect')
      .attr('x', i * rectWidth)
      .attr('width', rectWidth)
      .attr('height', rectHeight)
      .style('fill', (d) => colorScale(d.values?.[key] || 0))
      .style('stroke', 'white')
      .style('stroke-width', 1)
      .append('title') // Add tooltips
      .text((d) => `${d.name}: ${d.values?.[key]}`)

    // Add text values
    heatmapRows
      .append('text')
      .attr('x', i * rectWidth + rectWidth / 2)
      .attr('y', rectHeight / 2)
      .attr('dy', '.35em')
      .attr('text-anchor', 'middle')
      .style('font-size', '10px')
      .style('fill', (d) => {
        const value = d.values?.[key] || 0
        return value > (maxValue - minValue) / 2 + minValue ? 'white' : 'black'
      })
      .text((d) => d.values?.[key])
  })
}

function drawLegend(
  colorScale: d3.ScaleSequential<number, string>,
  minValue: number,
  maxValue: number
) {
  if (!legendRef.value) return

  const legendWidth = 200
  const legendHeight = 20

  const legend = d3
    .select(legendRef.value)
    .append('svg')
    .attr('width', legendWidth + 60)
    .attr('height', legendHeight + 30)

  const gradient = legend
    .append('defs')
    .append('linearGradient')
    .attr('id', 'gradient')
    .attr('x1', '0%')
    .attr('y1', '0%')
    .attr('x2', '100%')
    .attr('y2', '0%')

  const steps = 10
  for (let i = 0; i <= steps; i++) {
    const value = minValue + (i / steps) * (maxValue - minValue)
    gradient
      .append('stop')
      .attr('offset', `${(i / steps) * 100}%`)
      .attr('stop-color', colorScale(value))
  }

  legend
    .append('rect')
    .attr('x', 30)
    .attr('y', 10)
    .attr('width', legendWidth)
    .attr('height', legendHeight)
    .style('fill', 'url(#gradient)')

  const scale = d3.scaleLinear().domain([minValue, maxValue]).range([0, legendWidth])

  const axis = d3.axisBottom(scale).ticks(5)

  legend
    .append('g')
    .attr('transform', `translate(30, ${legendHeight + 10})`)
    .call(axis)
}

// Main render function
function render() {
  if (!chartRef.value) return

  // Clear previous rendering
  d3.select(chartRef.value).selectAll('*').remove()
  d3.select(legendRef.value).selectAll('*').remove()

  const root = d3.hierarchy(props.data)
  customLayout(root)

  const svg = d3
    .select(chartRef.value)
    .append('svg')
    .attr('width', width + margin.left + margin.right)
    .attr('height', height + margin.top + margin.bottom)
    .append('g')
    .attr('transform', `translate(${margin.left},${margin.top})`)

  const leafNodes = root.leaves()
  const { scale: colorScale, minValue, maxValue } = createColorScale(leafNodes)

  drawDendrogramLinks(svg, root)
  drawHeatmap(svg, leafNodes, colorScale, minValue, maxValue)
  drawLegend(colorScale, minValue, maxValue)

  chart.value = svg
}

// Lifecycle hooks and watchers
onMounted(() => {
  render()
})

watch(
  () => props.data,
  () => {
    render()
  },
  { deep: true }
)

watch(
  () => props.colorScheme,
  () => {
    render()
  }
)

onUnmounted(() => {
  if (chart.value) {
    chart.value.remove()
  }
})
</script>

<style scoped>
.dendrogram-heatmap {
  position: relative;
}

.legend {
  margin-top: 10px;
}
</style>
