import { apiPart } from '../../src/page'
import ASmallFlow from '../../../examples/flow_graph/a_small_flow'
import aSmallFlowRust from '../../../examples/flow_graph/a_small_flow.rs?raw'
import aSmallFlowTsx from '../../../examples/flow_graph/a_small_flow.tsx?raw'
import FollowingAPath from '../../../examples/flow_graph/following_a_path'
import followingAPathRust from '../../../examples/flow_graph/following_a_path.rs?raw'
import followingAPathTsx from '../../../examples/flow_graph/following_a_path.tsx?raw'
import SwitchingViews from '../../../examples/flow_graph/switching_views'
import switchingViewsRust from '../../../examples/flow_graph/switching_views.rs?raw'
import switchingViewsTsx from '../../../examples/flow_graph/switching_views.tsx?raw'
import StatesAndLiveSignal from '../../../examples/flow_graph/states_and_live_signal'
import statesAndLiveSignalRust from '../../../examples/flow_graph/states_and_live_signal.rs?raw'
import statesAndLiveSignalTsx from '../../../examples/flow_graph/states_and_live_signal.tsx?raw'
import { playground } from './playground'
import type { PageDoc } from '../../src/page'
import type {
  FlowColumn,
  FlowEdge,
  FlowGraphProps,
  FlowLegendItem,
  FlowNode
} from '@thoth-dev/grid-ds'

const TONES = ["'ink'", "'quiet'", "'muted'", "'success'", "'warning'", "'danger'"]
const STYLES = ["'solid'", "'dashed'", "'dotted'", "'dashdot'"]

const page: PageDoc = {
  api: [
    apiPart<FlowGraphProps>('FlowGraph', [
      { name: 'actions', text: 'Content at the end of the header, such as a view switch.', types: ['ReactNode'] },
      { name: 'className', text: 'Goes to the outer section.', types: ['string'] },
      { name: 'columns', required: true, text: 'Columns from left to right.', types: ['FlowColumn[]'] },
      { def: 'null', name: 'defaultSelected', text: 'First selected card, when the graph keeps it.', types: ['string | null'] },
      { name: 'description', text: 'Line under the title.', types: ['ReactNode'] },
      { name: 'edges', required: true, text: 'Lines between cards. They cannot be edited by the user.', types: ['FlowEdge[]'] },
      { def: "'Flow graph'", name: 'label', text: 'Names the graph when there is no title.', types: ['string'] },
      { name: 'legend', text: 'Key under the graph that explains the lines.', types: ['FlowLegendItem[]'] },
      { name: 'nodes', required: true, text: 'The cards, in the order they stack.', types: ['FlowNode[]'] },
      { name: 'onSelect', text: 'Runs with the id of the card to select, or null to clear.', types: ['(id: string | null) => void'] },
      { name: 'selected', text: 'Controls the selected card.', types: ['string | null'] },
      { name: 'title', text: 'Heading of the graph, which also names it.', types: ['ReactNode'] }
    ]),
    apiPart<FlowColumn>('FlowColumn', [
      { def: "'center'", name: 'align', text: 'Where the cards of the column sit.', types: ["'center'", "'start'"] },
      { name: 'icon', text: 'Icon before the label.', types: ['IconName'] },
      { name: 'id', required: true, text: 'Nodes point to it.', types: ['string'] },
      { name: 'label', required: true, text: 'Heading and name of the column.', types: ['string'] }
    ]),
    apiPart<FlowNode>('FlowNode', [
      { name: 'column', required: true, text: 'Id of its column.', types: ['string'] },
      { name: 'icon', text: 'Icon before the title.', types: ['IconName'] },
      { name: 'id', required: true, text: 'Edges and selected point to it.', types: ['string'] },
      { name: 'subtitle', text: 'Short mono status, such as Master 100%.', types: ['string'] },
      { name: 'title', required: true, text: 'Name of the card. Long titles are cut.', types: ['string'] },
      {
        def: "'ink'",
        name: 'tone',
        text: 'muted fades the title. success, warning and danger colour the subtitle, only for a real state.',
        types: TONES
      }
    ]),
    apiPart<FlowEdge>('FlowEdge', [
      { def: 'false', name: 'animated', text: 'Moves a soft dash along a solid line, unless motion is reduced.', types: ['boolean'] },
      { name: 'from', required: true, text: 'Id of the source card.', types: ['string'] },
      { def: "'solid'", name: 'style', text: 'Tells groups of lines apart.', types: STYLES },
      { name: 'to', required: true, text: 'Id of the target card.', types: ['string'] },
      { def: "'ink'", name: 'tone', text: 'quiet for a second group, muted for off, a state tone for a real state.', types: TONES }
    ]),
    apiPart<FlowLegendItem>('FlowLegendItem', [
      { name: 'label', required: true, text: 'What the line means.', types: ['string'] },
      { def: "'solid'", name: 'style', text: 'Style of the sample line.', types: STYLES },
      { def: "'ink'", name: 'tone', text: 'Tone of the sample line.', types: TONES }
    ])
  ],
  donts: [
    'Use success or warning as decoration to colour a group.',
    'Draw more than about 40 edges; a dense graph stops being readable.'
  ],
  dos: ['Tell groups of lines apart with style.', 'Explain each style in the legend.'],
  examples: [
    {
      title: 'A small flow',
      code: { rust: aSmallFlowRust, tsx: aSmallFlowTsx },
      component: ASmallFlow,
      text: 'Click a card to keep its whole path and dim the rest. Dashed lines are muted.'
    },
    {
      title: 'Following a path',
      code: { rust: followingAPathRust, tsx: followingAPathTsx },
      component: FollowingAPath,
      text: 'The app can keep the selection. Click the card again or press Esc to clear.'
    },
    {
      title: 'Switching views',
      code: { rust: switchingViewsRust, tsx: switchingViewsTsx },
      component: SwitchingViews,
      text: 'The header takes a title, a description and actions.'
    },
    {
      title: 'States and live signal',
      code: { rust: statesAndLiveSignalRust, tsx: statesAndLiveSignalTsx },
      component: StatesAndLiveSignal,
      text: 'State tones mark real states, and animated lines show a live signal.'
    }
  ],
  instead: [
    { name: 'Stepper', text: 'One path of steps in order.' },
    { name: 'Tree', text: 'Items with one parent each.' },
    { name: 'Table', text: 'Many links that read better as rows.' }
  ],
  keyboard: [
    { keys: ['Tab'], text: 'Moves into and out of the graph, which is one tab stop.' },
    { keys: ['Up', 'Down'], text: 'Moves to the card above or below in the column.' },
    { keys: ['Left', 'Right'], text: 'Moves to the nearest card of the next column, a connected one first.' },
    { keys: ['Home', 'End'], text: 'Moves to the first or last card of the column.' },
    { keys: ['Enter', 'Space'], text: 'Selects the focused card, or clears it.' },
    { keys: ['Esc'], text: 'Clears the selection.' }
  ],
  playground,
  summary: 'A routing diagram of cards in columns, joined by curved lines. It shows links; users cannot edit them.'
}

export default page
