import { Children, cloneElement, isValidElement, useEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import './text-reveal.css'

type Props={as?:'h1'|'h2'|'p';children:ReactNode;id?:string;className?:string;variant?:'heading'|'body'|'hero'}

// Adapted from Itaipu's care-heading: words rise gently as their blur clears.
// Existing spans, emphasis, explicit lines and whitespace remain intact.
export default function RevealText({as:Tag='h2',children,id,className,variant='heading'}:Props){
 const element=useRef<HTMLHeadingElement & HTMLParagraphElement>(null)
 useEffect(()=>{
  const node=element.current
  if(!node||!('IntersectionObserver' in window))return
  const preference=matchMedia('(prefers-reduced-motion: reduce)')
  let observer:IntersectionObserver|undefined
  let completed=false
  const setup=()=>{
   observer?.disconnect()
   if(preference.matches||completed){node.dataset.textState='shown';return}
   node.dataset.textState='waiting'
   observer=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting)){
     completed=true
     node.dataset.textState='shown'
     observer?.disconnect()
    }
   },{threshold:.12,rootMargin:'-80px 0px -6%'})
   observer.observe(node)
  }
  setup()
  preference.addEventListener('change',setup)
  return()=>{observer?.disconnect();preference.removeEventListener('change',setup);delete node.dataset.textState}
 },[])
 let index=0
 const split=(nodes:ReactNode):ReactNode=>Children.map(nodes,node=>{
  if(typeof node==='string'||typeof node==='number')return String(node).split(/(\s+)/).map((part,i)=>{
   if(!part.trim())return part
   const step=variant==='body'?18:variant==='hero'?55:45
   const order=index++
   const delay=Math.min(order*step,variant==='body'?220:450)
   return <span key={i} className="reveal-word" style={{'--reveal-delay':`${delay}ms`,'--reveal-order':order} as CSSProperties}>{part}</span>
  })
  if(isValidElement<{children?:ReactNode}>(node)&&node.props.children!==undefined)return cloneElement(node,{},split(node.props.children))
  return node
 })
 return <Tag ref={element} id={id} className={className} data-text-reveal={variant}>{split(children)}</Tag>
}
