// Removes the background of a photo with macOS Vision "subject lift" (macOS 14+).
// Usage: swift lift_subject.swift <in.png|jpg> <out.png>
// Exit 2 = no subject found; exit 1 = other error.
import Foundation
import Vision
import CoreImage
import ImageIO
import UniformTypeIdentifiers

let args = CommandLine.arguments
guard args.count == 3 else { FileHandle.standardError.write("usage: lift_subject in out\n".data(using: .utf8)!); exit(1) }
let inURL = URL(fileURLWithPath: args[1]), outURL = URL(fileURLWithPath: args[2])

guard let ci = CIImage(contentsOf: inURL, options: [.applyOrientationProperty: true]) else { exit(1) }
let handler = VNImageRequestHandler(ciImage: ci)
let req = VNGenerateForegroundInstanceMaskRequest()
do { try handler.perform([req]) } catch { FileHandle.standardError.write("\(error)\n".data(using: .utf8)!); exit(1) }
guard let obs = req.results?.first, !obs.allInstances.isEmpty else { exit(2) }
do {
  let buf = try obs.generateMaskedImage(ofInstances: obs.allInstances, from: handler, croppedToInstancesExtent: true)
  let out = CIImage(cvPixelBuffer: buf)
  let ctx = CIContext()
  guard let cg = ctx.createCGImage(out, from: out.extent),
        let dest = CGImageDestinationCreateWithURL(outURL as CFURL, UTType.png.identifier as CFString, 1, nil) else { exit(1) }
  CGImageDestinationAddImage(dest, cg, nil)
  exit(CGImageDestinationFinalize(dest) ? 0 : 1)
} catch { FileHandle.standardError.write("\(error)\n".data(using: .utf8)!); exit(1) }
