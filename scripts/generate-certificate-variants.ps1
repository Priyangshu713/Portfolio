$ErrorActionPreference = "Stop"

$projectRoot = Split-Path -Parent $PSScriptRoot
$previewDir = Join-Path $projectRoot "public\certificates\previews"
$optimizedDir = Join-Path $projectRoot "public\certificates\optimized"

New-Item -ItemType Directory -Force -Path $previewDir | Out-Null
New-Item -ItemType Directory -Force -Path $optimizedDir | Out-Null

Add-Type -AssemblyName System.Drawing

function Save-JpegVariant {
    param(
        [Parameter(Mandatory = $true)][string]$SourcePath,
        [Parameter(Mandatory = $true)][string]$OutputPath,
        [Parameter(Mandatory = $true)][int]$MaxWidth,
        [Parameter(Mandatory = $true)][long]$Quality,
        [int]$RotateDegrees = 0
    )

    $image = [System.Drawing.Image]::FromFile($SourcePath)
    try {
        if ($RotateDegrees -eq 90) {
            $image.RotateFlip([System.Drawing.RotateFlipType]::Rotate90FlipNone)
        }
        elseif ($RotateDegrees -eq 180) {
            $image.RotateFlip([System.Drawing.RotateFlipType]::Rotate180FlipNone)
        }
        elseif ($RotateDegrees -eq 270) {
            $image.RotateFlip([System.Drawing.RotateFlipType]::Rotate270FlipNone)
        }

        $scale = [Math]::Min(1.0, [double]$MaxWidth / [double]$image.Width)
        $width = [Math]::Max(1, [int]($image.Width * $scale))
        $height = [Math]::Max(1, [int]($image.Height * $scale))

        $bitmap = New-Object System.Drawing.Bitmap $width, $height
        $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
        try {
            $graphics.Clear([System.Drawing.Color]::White)
            $graphics.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
            $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
            $graphics.DrawImage($image, 0, 0, $width, $height)

            $encoder = [System.Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() |
                Where-Object { $_.MimeType -eq "image/jpeg" }
            $encoderParams = New-Object System.Drawing.Imaging.EncoderParameters 1
            $encoderParams.Param[0] = New-Object System.Drawing.Imaging.EncoderParameter(
                [System.Drawing.Imaging.Encoder]::Quality,
                $Quality
            )

            $bitmap.Save($OutputPath, $encoder, $encoderParams)
        }
        finally {
            $graphics.Dispose()
            $bitmap.Dispose()
        }
    }
    finally {
        $image.Dispose()
    }
}

$certificates = @(
    @{
        Name = "12th-certificate"
        Source = "public\certificates\12th_certificate.jpg"
        RotateDegrees = 90
    },
    @{
        Name = "hul-english-it"
        Source = "public\certificates\HUL_english_it.jpg"
    },
    @{
        Name = "industrial-training"
        Source = "public\certificates\I_traning.jpg"
    },
    @{
        Name = "internship"
        Source = "public\certificates\internship.jpg"
    },
    @{
        Name = "nss"
        Source = "public\certificates\NSS.jpg"
    },
    @{
        Name = "udemy-data-analyst"
        Source = "https://udemy-certificate.s3.amazonaws.com/image/UC-0abe1558-04db-43e8-9f10-18031f915aab.jpg?v=1766983254000"
    },
    @{
        Name = "udemy-machine-learning"
        Source = "https://udemy-certificate.s3.amazonaws.com/image/UC-f6159429-2487-4508-a84f-2dc6e10ad97d.jpg?v=1724420600000"
    },
    @{
        Name = "udemy-python-bootcamp"
        Source = "https://udemy-certificate.s3.amazonaws.com/image/UC-69b0face-5d3f-4762-862c-ccf536422250.jpg?v=1733380052000"
    },
    @{
        Name = "great-learning-python"
        Source = "https://dtmvamahs40ux.cloudfront.net/ComplementaryCourseCertificate/3008596/original/Priyangshu_Dutta20230728-69-1eqt5v5.jpg"
    }
)

foreach ($certificate in $certificates) {
    $source = $certificate.Source
    $sourcePath = $null
    $downloaded = $false

    try {
        if ($source -match "^https?://") {
            $sourcePath = Join-Path $env:TEMP "$($certificate.Name)-certificate-source.jpg"
            Invoke-WebRequest -Uri $source -OutFile $sourcePath -UseBasicParsing -Headers @{
                "User-Agent" = "Mozilla/5.0"
            }
            $downloaded = $true
        }
        else {
            $sourcePath = Join-Path $projectRoot $source
        }

        $previewPath = Join-Path $previewDir "$($certificate.Name).jpg"
        $optimizedPath = Join-Path $optimizedDir "$($certificate.Name).jpg"

        $rotateDegrees = if ($certificate.ContainsKey("RotateDegrees")) { $certificate.RotateDegrees } else { 0 }

        Save-JpegVariant -SourcePath $sourcePath -OutputPath $previewPath -MaxWidth 56 -Quality 35 -RotateDegrees $rotateDegrees
        Save-JpegVariant -SourcePath $sourcePath -OutputPath $optimizedPath -MaxWidth 1400 -Quality 82 -RotateDegrees $rotateDegrees

        $previewSize = [Math]::Round((Get-Item $previewPath).Length / 1KB, 1)
        $optimizedSize = [Math]::Round((Get-Item $optimizedPath).Length / 1KB, 1)
        Write-Host "$($certificate.Name): preview ${previewSize}KB, optimized ${optimizedSize}KB"
    }
    catch {
        Write-Warning "Could not generate variants for $($certificate.Name): $($_.Exception.Message)"
    }
    finally {
        if ($downloaded -and $sourcePath -and (Test-Path $sourcePath)) {
            Remove-Item -LiteralPath $sourcePath -Force
        }
    }
}
